const express = require("express");
const { z } = require("zod");
const { query } = require("../db");
const { authRequired, requireRole } = require("../auth");

const eventsRouter = express.Router();

const EventCreate = z.object({
  title: z.string().min(2).max(180),
  eventType: z.string().max(80).optional().nullable(),
  description: z.string().max(4000).optional().nullable(),
  startAt: z.string().min(5),
  endAt: z.string().min(5),
  expectedAttendees: z.number().int().min(1).optional().nullable(),
});

eventsRouter.get("/", authRequired, async (req, res) => {
  const isAdmin = req.user.role === "ADMIN";
  const customerId = Number(req.user.sub);

  const rows = isAdmin
    ? await query(
        `
        SELECT e.id, e.title, e.event_type AS eventType, e.description, e.start_at AS startAt, e.end_at AS endAt,
               e.expected_attendees AS expectedAttendees, e.status, e.customer_user_id AS customerUserId
        FROM events e
        ORDER BY e.id DESC
        `,
        []
      )
    : await query(
        `
        SELECT e.id, e.title, e.event_type AS eventType, e.description, e.start_at AS startAt, e.end_at AS endAt,
               e.expected_attendees AS expectedAttendees, e.status, e.customer_user_id AS customerUserId
        FROM events e
        WHERE e.customer_user_id = ?
        ORDER BY e.id DESC
        `,
        [customerId]
      );

  res.json(rows);
});

eventsRouter.post("/", authRequired, requireRole("CUSTOMER"), async (req, res) => {
  const body = EventCreate.parse(req.body);
  const customerId = Number(req.user.sub);
  const result = await query(
    `
    INSERT INTO events (customer_user_id, title, event_type, description, start_at, end_at, expected_attendees, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT')
    `,
    [
      customerId,
      body.title,
      body.eventType || null,
      body.description || null,
      body.startAt,
      body.endAt,
      body.expectedAttendees ?? null,
    ]
  );
  res.status(201).json({ id: result.insertId });
});

eventsRouter.put("/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const body = EventCreate.parse(req.body);

  const isAdmin = req.user.role === "ADMIN";
  const customerId = Number(req.user.sub);

  const events = await query("SELECT customer_user_id AS customerUserId FROM events WHERE id=?", [id]);
  if (events.length === 0) return res.status(404).json({ message: "Event not found" });
  if (!isAdmin && events[0].customerUserId !== customerId) return res.status(403).json({ message: "Forbidden" });

  await query(
    `
    UPDATE events
    SET title=?, event_type=?, description=?, start_at=?, end_at=?, expected_attendees=?
    WHERE id=?
    `,
    [
      body.title,
      body.eventType || null,
      body.description || null,
      body.startAt,
      body.endAt,
      body.expectedAttendees ?? null,
      id,
    ]
  );
  res.json({ ok: true });
});

eventsRouter.get("/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const isAdmin = req.user.role === "ADMIN";
  const customerId = Number(req.user.sub);

  const rows = await query(
    `
    SELECT e.id, e.title, e.event_type AS eventType, e.description, e.start_at AS startAt, e.end_at AS endAt,
           e.expected_attendees AS expectedAttendees, e.status, e.customer_user_id AS customerUserId
    FROM events e
    WHERE e.id=?
    `,
    [id]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Event not found" });
  if (!isAdmin && rows[0].customerUserId !== customerId) return res.status(403).json({ message: "Forbidden" });
  return res.json(rows[0]);
});

module.exports = { eventsRouter };

