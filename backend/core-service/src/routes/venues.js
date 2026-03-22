const express = require("express");
const { z } = require("zod");
const { query } = require("../db");
const { authRequired, requireRole } = require("../auth");

const venuesRouter = express.Router();

const VenueUpsert = z.object({
  name: z.string().min(2).max(160),
  location: z.string().min(2).max(220),
  capacity: z.number().int().min(1),
  basePrice: z.number().nonnegative(),
});

venuesRouter.get("/", authRequired, async (req, res) => {
  const rows = await query(
    `SELECT 
      id, 
      name, 
      location, 
      city,
      address,
      latitude,
      longitude,
      capacity, 
      base_price AS basePrice,
      image_url AS imageUrl,
      venue_type AS venueType,
      rating,
      amenities,
      description
    FROM venues 
    ORDER BY id DESC`,
    []
  );
  res.json(rows);
});

venuesRouter.post("/", authRequired, requireRole("ADMIN"), async (req, res) => {
  const body = VenueUpsert.parse(req.body);
  const result = await query(
    "INSERT INTO venues (name, location, capacity, base_price) VALUES (?, ?, ?, ?)",
    [body.name, body.location, body.capacity, body.basePrice]
  );
  res.status(201).json({ id: result.insertId });
});

venuesRouter.put("/:id", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const body = VenueUpsert.parse(req.body);
  await query(
    "UPDATE venues SET name=?, location=?, capacity=?, base_price=? WHERE id=?",
    [body.name, body.location, body.capacity, body.basePrice, id]
  );
  res.json({ ok: true });
});

venuesRouter.delete("/:id", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  await query("DELETE FROM venues WHERE id=?", [id]);
  res.json({ ok: true });
});

// Availability check by date/time (returns venues not booked in APPROVED bookings)
venuesRouter.get("/availability/search", authRequired, async (req, res) => {
  const startAt = req.query.startAt;
  const endAt = req.query.endAt;
  if (!startAt || !endAt) {
    return res.status(400).json({ message: "startAt and endAt are required" });
  }

  const rows = await query(
    `
    SELECT 
      v.id, 
      v.name, 
      v.location, 
      v.city,
      v.address,
      v.latitude,
      v.longitude,
      v.capacity, 
      v.base_price AS basePrice,
      v.image_url AS imageUrl,
      v.venue_type AS venueType,
      v.rating,
      v.amenities,
      v.description
    FROM venues v
    WHERE v.id NOT IN (
      SELECT b.venue_id
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.status = 'APPROVED'
        AND NOT (e.end_at <= ? OR e.start_at >= ?)
    )
    ORDER BY v.name ASC
    `,
    [startAt, endAt]
  );
  return res.json(rows);
});

module.exports = { venuesRouter };

