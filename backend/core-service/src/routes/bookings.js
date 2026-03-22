const express = require("express");
const { z } = require("zod");
const { query } = require("../db");
const { authRequired, requireRole } = require("../auth");

const bookingsRouter = express.Router();

const BookingRequest = z.object({
  eventId: z.number().int().positive(),
  venueId: z.number().int().positive(),
  vendorIds: z.array(z.number().int().positive()).default([]),
});

bookingsRouter.get("/", authRequired, async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const customerId = Number(req.user.sub);

  const rows = isAdmin
    ? await query(
        `
        SELECT b.id, b.status, b.total_price AS totalPrice, b.decision_note AS decisionNote,
               b.created_at AS createdAt, b.decided_at AS decidedAt,
               e.id AS eventId, e.title AS eventTitle, e.start_at AS startAt, e.end_at AS endAt,
               e.customer_user_id AS customerUserId,
               v.id AS venueId, v.name AS venueName
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        JOIN venues v ON v.id = b.venue_id
        ORDER BY b.id DESC
        `,
        []
      )
    : await query(
        `
        SELECT b.id, b.status, b.total_price AS totalPrice, b.decision_note AS decisionNote,
               b.created_at AS createdAt, b.decided_at AS decidedAt,
               e.id AS eventId, e.title AS eventTitle, e.start_at AS startAt, e.end_at AS endAt,
               e.customer_user_id AS customerUserId,
               v.id AS venueId, v.name AS venueName
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        JOIN venues v ON v.id = b.venue_id
        WHERE e.customer_user_id = ?
        ORDER BY b.id DESC
        `,
        [customerId]
      );

  res.json(rows);
});

bookingsRouter.get("/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const isAdmin = req.user.role === "ADMIN";
  const customerId = Number(req.user.sub);

  const rows = await query(
    `
    SELECT b.id, b.status, b.total_price AS totalPrice, b.decision_note AS decisionNote,
           b.created_at AS createdAt, b.decided_at AS decidedAt,
           e.id AS eventId, e.title AS eventTitle, e.start_at AS startAt, e.end_at AS endAt,
           e.customer_user_id AS customerUserId,
           v.id AS venueId, v.name AS venueName, v.location AS venueLocation
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    JOIN venues v ON v.id = b.venue_id
    WHERE b.id = ?
    `,
    [id]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Booking not found" });
  if (!isAdmin && rows[0].customerUserId !== customerId) return res.status(403).json({ message: "Forbidden" });

  const vendorRows = await query(
    `
    SELECT vd.id, vd.name, vd.service_type AS serviceType, vd.price
    FROM booking_vendors bv
    JOIN vendors vd ON vd.id = bv.vendor_id
    WHERE bv.booking_id = ?
    ORDER BY vd.name ASC
    `,
    [id]
  );

  return res.json({ ...rows[0], vendors: vendorRows });
});

// Customer requests a booking (PENDING)
bookingsRouter.post("/", authRequired, requireRole("CUSTOMER"), async (req, res) => {
  const body = BookingRequest.parse(req.body);
  const customerId = Number(req.user.sub);

  const events = await query(
    "SELECT id, customer_user_id AS customerUserId, start_at AS startAt, end_at AS endAt FROM events WHERE id=?",
    [body.eventId]
  );
  if (events.length === 0) return res.status(404).json({ message: "Event not found" });
  if (events[0].customerUserId !== customerId) return res.status(403).json({ message: "Forbidden" });

  // Compute price (venue base + vendor sum)
  const venues = await query("SELECT base_price AS basePrice FROM venues WHERE id=?", [body.venueId]);
  if (venues.length === 0) return res.status(400).json({ message: "Invalid venue" });
  const vendorSum =
    body.vendorIds.length === 0
      ? 0
      : (
          await query(
            `SELECT COALESCE(SUM(price), 0) AS total FROM vendors WHERE id IN (${body.vendorIds
              .map(() => "?")
              .join(",")})`,
            body.vendorIds
          )
        )[0].total;
  const totalPrice = Number(venues[0].basePrice) + Number(vendorSum);

  // Create booking (pending)
  const result = await query(
    "INSERT INTO bookings (event_id, venue_id, status, total_price) VALUES (?, ?, 'PENDING', ?)",
    [body.eventId, body.venueId, totalPrice]
  );
  const bookingId = result.insertId;

  // Join vendors
  for (const vendorId of body.vendorIds) {
    await query("INSERT INTO booking_vendors (booking_id, vendor_id) VALUES (?, ?)", [bookingId, vendorId]);
  }

  await query("UPDATE events SET status='BOOKING_PENDING' WHERE id=?", [body.eventId]);

  res.status(201).json({ id: bookingId });
});

const ApproveReject = z.object({
  decisionNote: z.string().max(400).optional().nullable(),
});

// Admin approves booking (also prevents venue overlap with existing APPROVED bookings)
bookingsRouter.post("/:id/approve", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const body = ApproveReject.parse(req.body);
  const adminId = Number(req.user.sub);

  const rows = await query(
    `
    SELECT b.id, b.status, b.venue_id AS venueId, b.event_id AS eventId,
           e.start_at AS startAt, e.end_at AS endAt
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.id = ?
    `,
    [id]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Booking not found" });
  if (rows[0].status !== "PENDING") return res.status(400).json({ message: "Only PENDING bookings can be approved" });

  // Check overlap against already-approved bookings for same venue
  const conflicts = await query(
    `
    SELECT b2.id
    FROM bookings b2
    JOIN events e2 ON e2.id = b2.event_id
    WHERE b2.status = 'APPROVED'
      AND b2.venue_id = ?
      AND NOT (e2.end_at <= ? OR e2.start_at >= ?)
    LIMIT 1
    `,
    [rows[0].venueId, rows[0].startAt, rows[0].endAt]
  );
  if (conflicts.length > 0) {
    return res.status(409).json({ message: "Venue is already booked for that time slot" });
  }

  await query(
    "UPDATE bookings SET status='APPROVED', decision_note=?, decided_at=NOW(), decided_by_admin_user_id=? WHERE id=?",
    [body.decisionNote || null, adminId, id]
  );
  await query("UPDATE events SET status='BOOKED' WHERE id=?", [rows[0].eventId]);

  res.json({ ok: true });
});

// Admin rejects booking
bookingsRouter.post("/:id/reject", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const body = ApproveReject.parse(req.body);
  const adminId = Number(req.user.sub);

  const rows = await query(
    "SELECT b.id, b.status, b.event_id AS eventId FROM bookings b WHERE b.id=?",
    [id]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Booking not found" });
  if (rows[0].status !== "PENDING") return res.status(400).json({ message: "Only PENDING bookings can be rejected" });

  await query(
    "UPDATE bookings SET status='REJECTED', decision_note=?, decided_at=NOW(), decided_by_admin_user_id=? WHERE id=?",
    [body.decisionNote || null, adminId, id]
  );
  await query("UPDATE events SET status='DRAFT' WHERE id=?", [rows[0].eventId]);

  res.json({ ok: true });
});

module.exports = { bookingsRouter };

