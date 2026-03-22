const express = require("express");
const { z } = require("zod");
const { query } = require("../db");
const { authRequired } = require("../auth");

const attendeesRouter = express.Router();

const AttendeeCreate = z.object({
  name: z.string().min(2).max(160),
  email: z.string().email().max(190),
  phone: z.string().max(40).optional().nullable(),
});

const AttendeeUpdate = z.object({
  name: z.string().min(2).max(160).optional(),
  email: z.string().email().max(190).optional(),
  phone: z.string().max(40).optional().nullable(),
  rsvpStatus: z.enum(["INVITED", "ACCEPTED", "DECLINED", "MAYBE"]).optional(),
});

const BulkAttendeeCreate = z.object({
  attendees: z.array(AttendeeCreate).min(1).max(100),
});

const SendInvitations = z.object({
  attendeeIds: z.array(z.number().int().positive()).optional(),
  subject: z.string().max(200).optional(),
  customMessage: z.string().max(1000).optional(),
});

const SendReminders = z.object({
  attendeeIds: z.array(z.number().int().positive()).optional(),
  reminderType: z.enum(["ONE_DAY", "ONE_WEEK", "CUSTOM"]).default("ONE_DAY"),
  customMessage: z.string().max(1000).optional(),
});

// Helper: Check if user owns the event
async function checkEventOwnership(eventId, userId, isAdmin) {
  const events = await query(
    "SELECT id, customer_user_id AS customerUserId, title FROM events WHERE id=?",
    [eventId]
  );
  if (events.length === 0) {
    return { error: "Event not found", status: 404 };
  }
  if (!isAdmin && events[0].customerUserId !== userId) {
    return { error: "Forbidden", status: 403 };
  }
  return { event: events[0] };
}

// Get all attendees for an event
attendeesRouter.get("/events/:eventId/attendees", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  const attendees = await query(
    `
    SELECT id, name, email, phone, rsvp_status AS rsvpStatus, 
           invited_at AS invitedAt, created_at AS createdAt
    FROM attendees
    WHERE event_id = ?
    ORDER BY created_at DESC
    `,
    [eventId]
  );

  res.json(attendees);
});

// Create a single attendee
attendeesRouter.post("/events/:eventId/attendees", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";
  const body = AttendeeCreate.parse(req.body);

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  // Check for duplicate email in same event
  const existing = await query(
    "SELECT id FROM attendees WHERE event_id=? AND email=?",
    [eventId, body.email]
  );
  if (existing.length > 0) {
    return res.status(400).json({ message: "Attendee with this email already exists for this event" });
  }

  const result = await query(
    `
    INSERT INTO attendees (event_id, name, email, phone, rsvp_status)
    VALUES (?, ?, ?, ?, 'INVITED')
    `,
    [eventId, body.name, body.email, body.phone || null]
  );

  res.status(201).json({ id: result.insertId });
});

// Bulk create attendees
attendeesRouter.post("/events/:eventId/attendees/bulk", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";
  const body = BulkAttendeeCreate.parse(req.body);

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  const created = [];
  const errors = [];

  for (const attendee of body.attendees) {
    try {
      // Check for duplicate
      const existing = await query(
        "SELECT id FROM attendees WHERE event_id=? AND email=?",
        [eventId, attendee.email]
      );
      
      if (existing.length > 0) {
        errors.push({ email: attendee.email, reason: "Already exists" });
        continue;
      }

      const result = await query(
        `
        INSERT INTO attendees (event_id, name, email, phone, rsvp_status)
        VALUES (?, ?, ?, ?, 'INVITED')
        `,
        [eventId, attendee.name, attendee.email, attendee.phone || null]
      );

      created.push({ id: result.insertId, email: attendee.email });
    } catch (err) {
      errors.push({ email: attendee.email, reason: err.message });
    }
  }

  res.status(201).json({ created, errors });
});

// Update attendee
attendeesRouter.put("/attendees/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";
  const body = AttendeeUpdate.parse(req.body);

  const attendees = await query(
    "SELECT a.id, a.event_id AS eventId, e.customer_user_id AS customerUserId FROM attendees a JOIN events e ON e.id = a.event_id WHERE a.id=?",
    [id]
  );
  if (attendees.length === 0) return res.status(404).json({ message: "Attendee not found" });
  if (!isAdmin && attendees[0].customerUserId !== userId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const updates = [];
  const values = [];

  if (body.name !== undefined) {
    updates.push("name=?");
    values.push(body.name);
  }
  if (body.email !== undefined) {
    updates.push("email=?");
    values.push(body.email);
  }
  if (body.phone !== undefined) {
    updates.push("phone=?");
    values.push(body.phone || null);
  }
  if (body.rsvpStatus !== undefined) {
    updates.push("rsvp_status=?");
    values.push(body.rsvpStatus);
  }

  if (updates.length === 0) {
    return res.json({ ok: true });
  }

  values.push(id);
  await query(`UPDATE attendees SET ${updates.join(", ")} WHERE id=?`, values);

  res.json({ ok: true });
});

// Delete attendee
attendeesRouter.delete("/attendees/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";

  const attendees = await query(
    "SELECT a.id, a.event_id AS eventId, e.customer_user_id AS customerUserId FROM attendees a JOIN events e ON e.id = a.event_id WHERE a.id=?",
    [id]
  );
  if (attendees.length === 0) return res.status(404).json({ message: "Attendee not found" });
  if (!isAdmin && attendees[0].customerUserId !== userId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await query("DELETE FROM attendees WHERE id=?", [id]);
  res.json({ ok: true });
});

// Send invitations
attendeesRouter.post("/events/:eventId/invitations/send", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";
  const body = SendInvitations.parse(req.body);

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  const event = check.event;

  // Get event details
  const eventDetails = await query(
    `
    SELECT e.title, e.start_at AS startAt, e.end_at AS endAt, e.description,
           v.name AS venueName, v.location AS venueLocation,
           u.name AS customerName
    FROM events e
    LEFT JOIN bookings b ON b.event_id = e.id AND b.status = 'APPROVED'
    LEFT JOIN venues v ON v.id = b.venue_id
    LEFT JOIN users u ON u.id = e.customer_user_id
    WHERE e.id = ?
    LIMIT 1
    `,
    [eventId]
  );

  if (eventDetails.length === 0) {
    return res.status(400).json({ message: "Event details not found" });
  }

  const details = eventDetails[0];

  // Get attendees to invite
  let attendees;
  if (body.attendeeIds && body.attendeeIds.length > 0) {
    attendees = await query(
      `SELECT id, name, email FROM attendees WHERE event_id=? AND id IN (${body.attendeeIds.map(() => "?").join(",")})`,
      [eventId, ...body.attendeeIds]
    );
  } else {
    attendees = await query(
      "SELECT id, name, email FROM attendees WHERE event_id=?",
      [eventId]
    );
  }

  if (attendees.length === 0) {
    return res.status(400).json({ message: "No attendees to invite" });
  }

  const sent = [];

  for (const attendee of attendees) {
    const subject = body.subject || `You're Invited to ${details.title}`;
    
    const messageBody = body.customMessage || `Dear ${attendee.name},

You are cordially invited to ${details.title}.

Event Details:
- Event: ${details.title}
- Date: ${new Date(details.startAt).toLocaleDateString()} to ${new Date(details.endAt).toLocaleDateString()}
${details.venueName ? `- Venue: ${details.venueName}` : ""}
${details.venueLocation ? `- Location: ${details.venueLocation}` : ""}
${details.description ? `\nDescription:\n${details.description}` : ""}

Please RSVP at your earliest convenience.

Best regards,
${details.customerName || "EventZen Team"}`;

    // Mock email sending (console log + save to DB)
    console.log(`\n========== INVITATION EMAIL ==========`);
    console.log(`To: ${attendee.email}`);
    console.log(`Subject: ${subject}`);
    console.log(`\n${messageBody}`);
    console.log(`======================================\n`);

    // Save to message_outbox
    await query(
      `
      INSERT INTO message_outbox (event_id, attendee_id, message_type, subject, body)
      VALUES (?, ?, 'INVITATION', ?, ?)
      `,
      [eventId, attendee.id, subject, messageBody]
    );

    // Update invited_at timestamp
    await query("UPDATE attendees SET invited_at=NOW() WHERE id=?", [attendee.id]);

    sent.push({ attendeeId: attendee.id, email: attendee.email });
  }

  res.json({ sent: sent.length, recipients: sent });
});

// Send reminders
attendeesRouter.post("/events/:eventId/reminders/send", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";
  const body = SendReminders.parse(req.body);

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  // Get event details
  const eventDetails = await query(
    `
    SELECT e.title, e.start_at AS startAt, e.end_at AS endAt,
           v.name AS venueName, v.location AS venueLocation,
           u.name AS customerName
    FROM events e
    LEFT JOIN bookings b ON b.event_id = e.id AND b.status = 'APPROVED'
    LEFT JOIN venues v ON v.id = b.venue_id
    LEFT JOIN users u ON u.id = e.customer_user_id
    WHERE e.id = ?
    LIMIT 1
    `,
    [eventId]
  );

  if (eventDetails.length === 0) {
    return res.status(400).json({ message: "Event details not found" });
  }

  const details = eventDetails[0];

  // Get attendees to remind
  let attendees;
  if (body.attendeeIds && body.attendeeIds.length > 0) {
    attendees = await query(
      `SELECT id, name, email, rsvp_status AS rsvpStatus FROM attendees WHERE event_id=? AND id IN (${body.attendeeIds.map(() => "?").join(",")})`,
      [eventId, ...body.attendeeIds]
    );
  } else {
    // Only remind those who haven't declined
    attendees = await query(
      "SELECT id, name, email, rsvp_status AS rsvpStatus FROM attendees WHERE event_id=? AND rsvp_status != 'DECLINED'",
      [eventId]
    );
  }

  if (attendees.length === 0) {
    return res.status(400).json({ message: "No attendees to remind" });
  }

  const sent = [];
  const reminderTypeText = body.reminderType === "ONE_WEEK" ? "1 week" : "1 day";

  for (const attendee of attendees) {
    const subject = `Reminder: ${details.title} is coming up!`;
    
    const messageBody = body.customMessage || `Dear ${attendee.name},

This is a friendly reminder that ${details.title} is coming up soon!

Event Details:
- Event: ${details.title}
- Date: ${new Date(details.startAt).toLocaleDateString()} to ${new Date(details.endAt).toLocaleDateString()}
${details.venueName ? `- Venue: ${details.venueName}` : ""}
${details.venueLocation ? `- Location: ${details.venueLocation}` : ""}

${attendee.rsvpStatus === "INVITED" ? "Please remember to RSVP if you haven't already." : ""}

We look forward to seeing you there!

Best regards,
${details.customerName || "EventZen Team"}`;

    // Mock email sending
    console.log(`\n========== REMINDER EMAIL ==========`);
    console.log(`To: ${attendee.email}`);
    console.log(`Subject: ${subject}`);
    console.log(`\n${messageBody}`);
    console.log(`====================================\n`);

    // Save to message_outbox
    await query(
      `
      INSERT INTO message_outbox (event_id, attendee_id, message_type, subject, body)
      VALUES (?, ?, 'REMINDER', ?, ?)
      `,
      [eventId, attendee.id, subject, messageBody]
    );

    sent.push({ attendeeId: attendee.id, email: attendee.email });
  }

  res.json({ sent: sent.length, recipients: sent });
});

// Get message history
attendeesRouter.get("/events/:eventId/messages", authRequired, async (req, res) => {
  const eventId = Number(req.params.eventId);
  const userId = Number(req.user.sub);
  const isAdmin = req.user.role === "ADMIN";

  const check = await checkEventOwnership(eventId, userId, isAdmin);
  if (check.error) return res.status(check.status).json({ message: check.error });

  const messages = await query(
    `
    SELECT m.id, m.message_type AS messageType, m.subject, m.body,
           m.created_at AS createdAt,
           a.name AS attendeeName, a.email AS attendeeEmail
    FROM message_outbox m
    LEFT JOIN attendees a ON a.id = m.attendee_id
    WHERE m.event_id = ?
    ORDER BY m.created_at DESC
    `,
    [eventId]
  );

  res.json(messages);
});

module.exports = { attendeesRouter };