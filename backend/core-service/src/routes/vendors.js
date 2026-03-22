const express = require("express");
const { z } = require("zod");
const { query } = require("../db");
const { authRequired, requireRole } = require("../auth");

const vendorsRouter = express.Router();

const VendorUpsert = z.object({
  name: z.string().min(2).max(160),
  serviceType: z.string().min(2).max(60),
  price: z.number().nonnegative(),
  contact: z.string().max(190).optional().nullable(),
  imageUrl: z.string().max(500).optional().nullable(),
  description: z.string().optional().nullable(),
  rating: z.number().min(0).max(5).optional().nullable(),
  location: z.string().max(220).optional().nullable(),
});

vendorsRouter.get("/", authRequired, async (req, res) => {
  const rows = await query(
    "SELECT id, name, service_type AS serviceType, price, contact, image_url AS imageUrl, description, rating, location FROM vendors ORDER BY id DESC",
    []
  );
  res.json(rows);
});

vendorsRouter.post("/", authRequired, requireRole("ADMIN"), async (req, res) => {
  const body = VendorUpsert.parse(req.body);
  const result = await query(
    "INSERT INTO vendors (name, service_type, price, contact, image_url, description, rating, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      body.name,
      body.serviceType,
      body.price,
      body.contact || null,
      body.imageUrl || null,
      body.description || null,
      body.rating || null,
      body.location || null,
    ]
  );
  res.status(201).json({ id: result.insertId });
});

vendorsRouter.put("/:id", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  const body = VendorUpsert.parse(req.body);
  await query(
    "UPDATE vendors SET name=?, service_type=?, price=?, contact=?, image_url=?, description=?, rating=?, location=? WHERE id=?",
    [
      body.name,
      body.serviceType,
      body.price,
      body.contact || null,
      body.imageUrl || null,
      body.description || null,
      body.rating || null,
      body.location || null,
      id,
    ]
  );
  res.json({ ok: true });
});

vendorsRouter.delete("/:id", authRequired, requireRole("ADMIN"), async (req, res) => {
  const id = Number(req.params.id);
  await query("DELETE FROM vendors WHERE id=?", [id]);
  res.json({ ok: true });
});

module.exports = { vendorsRouter };

