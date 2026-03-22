const express = require("express");
const { getPool } = require("../db");
const { authRequired, requireRole } = require("../auth");

const reportsRouter = express.Router();
reportsRouter.use(authRequired);
reportsRouter.use(requireRole("ADMIN"));

// Revenue reports
reportsRouter.get("/revenue/overview", async (req, res) => {
  const pool = getPool();
  try {
    const [result] = await pool.query(`
      SELECT 
        COUNT(*) as total_bookings,
        SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved_bookings,
        SUM(CASE WHEN status = 'APPROVED' THEN total_price ELSE 0 END) as total_revenue,
        AVG(CASE WHEN status = 'APPROVED' THEN total_price ELSE NULL END) as avg_booking_value,
        SUM(CASE WHEN status = 'PENDING' THEN total_price ELSE 0 END) as pending_revenue
      FROM bookings
    `);
    res.json({
      totalRevenue: parseFloat(result[0].total_revenue) || 0,
      confirmedRevenue: parseFloat(result[0].total_revenue) || 0,
      averageBookingValue: parseFloat(result[0].avg_booking_value) || 0,
      totalBookings: result[0].total_bookings || 0,
      approvedBookings: result[0].approved_bookings || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching revenue overview" });
  }
});

reportsRouter.get("/revenue/monthly", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as bookings_count,
        SUM(CASE WHEN status = 'APPROVED' THEN total_price ELSE 0 END) as revenue,
        AVG(CASE WHEN status = 'APPROVED' THEN total_price ELSE NULL END) as avg_value
      FROM bookings
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);
    res.json(rows.map(row => ({
      month: row.month,
      bookingCount: row.bookings_count || 0,
      revenue: parseFloat(row.revenue) || 0,
      averageValue: parseFloat(row.avg_value) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching monthly revenue" });
  }
});

// Venue analytics
reportsRouter.get("/venues/performance", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        v.id,
        v.name,
        v.location,
        v.city,
        v.capacity,
        v.base_price,
        v.venue_type,
        v.rating,
        COUNT(b.id) as total_bookings,
        COUNT(DISTINCT e.id) as total_events,
        SUM(CASE WHEN b.status = 'APPROVED' THEN 1 ELSE 0 END) as approved_bookings,
        SUM(CASE WHEN b.status = 'APPROVED' THEN b.total_price ELSE 0 END) as total_revenue,
        AVG(CASE WHEN b.status = 'APPROVED' THEN b.total_price ELSE NULL END) as avg_booking_value,
        ROUND((SUM(CASE WHEN b.status = 'APPROVED' THEN 1 ELSE 0 END) / NULLIF(COUNT(b.id), 0)) * 100, 0) as utilization_rate
      FROM venues v
      LEFT JOIN bookings b ON v.id = b.venue_id
      LEFT JOIN events e ON b.event_id = e.id
      GROUP BY v.id, v.name, v.location, v.city, v.capacity, v.base_price, v.venue_type, v.rating
      ORDER BY total_revenue DESC
    `);
    res.json(rows.map(row => ({
      venueId: row.id,
      venueName: row.name,
      location: row.location,
      city: row.city,
      capacity: row.capacity,
      basePrice: parseFloat(row.base_price) || 0,
      venueType: row.venue_type,
      rating: parseFloat(row.rating) || 0,
      totalBookings: row.total_bookings || 0,
      totalEvents: row.total_events || 0,
      totalRevenue: parseFloat(row.total_revenue) || 0,
      averageBookingValue: parseFloat(row.avg_booking_value) || 0,
      utilizationRate: row.utilization_rate || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching venue performance" });
  }
});

reportsRouter.get("/venues/utilization", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        v.id,
        v.name,
        v.city,
        v.venue_type,
        v.capacity,
        COUNT(b.id) as booking_count,
        SUM(CASE WHEN b.status = 'APPROVED' THEN 1 ELSE 0 END) as approved_count,
        ROUND((SUM(CASE WHEN b.status = 'APPROVED' THEN 1 ELSE 0 END) / NULLIF(COUNT(b.id), 0)) * 100, 2) as approval_rate
      FROM venues v
      LEFT JOIN bookings b ON v.id = b.venue_id
      GROUP BY v.id, v.name, v.city, v.venue_type, v.capacity
      ORDER BY booking_count DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching venue utilization" });
  }
});

// Event analytics
reportsRouter.get("/events/statistics", async (req, res) => {
  const pool = getPool();
  try {
    const [result] = await pool.query(`
      SELECT 
        COUNT(*) as total_events,
        SUM(CASE WHEN status = 'DRAFT' THEN 1 ELSE 0 END) as draft_events,
        SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed_events,
        SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_events,
        SUM(CASE WHEN start_at > NOW() THEN 1 ELSE 0 END) as upcoming_events,
        AVG(expected_attendees) as avg_attendees,
        SUM(expected_attendees) as total_expected_attendees
      FROM events
    `);
    res.json({
      totalEvents: result[0].total_events || 0,
      draftEvents: result[0].draft_events || 0,
      confirmedEvents: result[0].confirmed_events || 0,
      cancelledEvents: result[0].cancelled_events || 0,
      upcomingEvents: result[0].upcoming_events || 0,
      averageAttendees: Math.round(parseFloat(result[0].avg_attendees) || 0),
      totalExpectedAttendees: result[0].total_expected_attendees || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching event statistics" });
  }
});

reportsRouter.get("/events/by-type", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        COALESCE(event_type, 'Not Specified') as event_type,
        COUNT(*) as count,
        AVG(expected_attendees) as avg_attendees,
        SUM(expected_attendees) as total_attendees
      FROM events
      GROUP BY event_type
      ORDER BY count DESC
    `);
    res.json(rows.map(row => ({
      eventType: row.event_type,
      eventCount: row.count || 0,
      averageAttendees: Math.round(parseFloat(row.avg_attendees) || 0),
      totalAttendees: row.total_attendees || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching events by type" });
  }
});

reportsRouter.get("/events/timeline", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as events_created,
        SUM(expected_attendees) as total_attendees
      FROM events
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching event timeline" });
  }
});

// Booking analytics
reportsRouter.get("/bookings/status-breakdown", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        status,
        COUNT(*) as count,
        SUM(total_price) as total_value,
        AVG(total_price) as avg_value
      FROM bookings
      GROUP BY status
      ORDER BY count DESC
    `);
    res.json(rows.map(row => ({
      status: row.status,
      count: row.count || 0,
      totalRevenue: parseFloat(row.total_value) || 0,
      averageValue: parseFloat(row.avg_value) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching booking status breakdown" });
  }
});

reportsRouter.get("/bookings/recent", async (req, res) => {
  const pool = getPool();
  const limit = parseInt(req.query.limit) || 50;
  try {
    const [rows] = await pool.query(`
      SELECT 
        b.id,
        b.status,
        b.total_price,
        b.created_at,
        b.decided_at,
        e.title as event_title,
        e.start_at as event_date,
        e.event_type,
        v.name as venue_name,
        v.location as venue_location,
        u.name as customer_name,
        u.email as customer_email,
        admin.name as decided_by
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN venues v ON b.venue_id = v.id
      JOIN users u ON e.customer_user_id = u.id
      LEFT JOIN users admin ON b.decided_by_admin_user_id = admin.id
      ORDER BY b.created_at DESC
      LIMIT ?
    `, [limit]);
    res.json(rows.map(row => ({
      bookingId: row.id,
      status: row.status,
      totalCost: parseFloat(row.total_price) || 0,
      createdAt: row.created_at,
      decidedAt: row.decided_at,
      eventName: row.event_title,
      eventDate: row.event_date,
      eventType: row.event_type,
      venueName: row.venue_name,
      venueLocation: row.venue_location,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      decidedBy: row.decided_by
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching recent bookings" });
  }
});

// User analytics
reportsRouter.get("/users/statistics", async (req, res) => {
  const pool = getPool();
  try {
    const [result] = await pool.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'CUSTOMER' THEN 1 ELSE 0 END) as customers,
        SUM(CASE WHEN role = 'ADMIN' THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) as active_users,
        SUM(CASE WHEN status = 'INACTIVE' THEN 1 ELSE 0 END) as inactive_users
      FROM users
    `);
    res.json({
      totalUsers: result[0].total_users || 0,
      customerCount: result[0].customers || 0,
      adminCount: result[0].admins || 0,
      activeUsers: result[0].active_users || 0,
      inactiveUsers: result[0].inactive_users || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user statistics" });
  }
});

reportsRouter.get("/users/activity", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        u.created_at,
        COUNT(DISTINCT e.id) as events_created,
        COUNT(DISTINCT b.id) as bookings_made,
        SUM(CASE WHEN b.status = 'APPROVED' THEN b.total_price ELSE 0 END) as total_spent
      FROM users u
      LEFT JOIN events e ON u.id = e.customer_user_id
      LEFT JOIN bookings b ON e.id = b.event_id
      WHERE u.role = 'CUSTOMER'
      GROUP BY u.id, u.name, u.email, u.role, u.created_at
      HAVING events_created > 0 OR bookings_made > 0
      ORDER BY total_spent DESC
      LIMIT 100
    `);
    res.json(rows.map(row => ({
      userId: row.id,
      fullName: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.created_at,
      totalEvents: row.events_created || 0,
      totalBookings: row.bookings_made || 0,
      totalSpent: parseFloat(row.total_spent) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user activity" });
  }
});

reportsRouter.get("/users/registration-timeline", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as registrations,
        SUM(CASE WHEN role = 'CUSTOMER' THEN 1 ELSE 0 END) as customers,
        SUM(CASE WHEN role = 'ADMIN' THEN 1 ELSE 0 END) as admins
      FROM users
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching registration timeline" });
  }
});

// Vendor analytics
reportsRouter.get("/vendors/usage", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        v.id,
        v.name,
        v.service_type,
        v.price,
        v.contact,
        COUNT(bv.booking_id) as booking_count,
        SUM(v.price) as total_cost
      FROM vendors v
      LEFT JOIN booking_vendors bv ON v.id = bv.vendor_id
      GROUP BY v.id, v.name, v.service_type, v.price, v.contact
      ORDER BY booking_count DESC
    `);
    res.json(rows.map(row => ({
      vendorId: row.id,
      vendorName: row.name,
      serviceType: row.service_type,
      price: parseFloat(row.price) || 0,
      contact: row.contact,
      timesUsed: row.booking_count || 0,
      totalCost: parseFloat(row.total_cost) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching vendor usage" });
  }
});

reportsRouter.get("/vendors/by-service-type", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        v.service_type,
        COUNT(DISTINCT v.id) as vendor_count,
        COUNT(bv.booking_id) as total_bookings,
        AVG(v.price) as avg_price,
        MIN(v.price) as min_price,
        MAX(v.price) as max_price
      FROM vendors v
      LEFT JOIN booking_vendors bv ON v.id = bv.vendor_id
      GROUP BY v.service_type
      ORDER BY vendor_count DESC
    `);
    res.json(rows.map(row => ({
      serviceType: row.service_type,
      vendorCount: row.vendor_count || 0,
      totalBookings: row.total_bookings || 0,
      averagePrice: parseFloat(row.avg_price) || 0,
      minPrice: parseFloat(row.min_price) || 0,
      maxPrice: parseFloat(row.max_price) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching vendors by service type" });
  }
});

// Attendee analytics
reportsRouter.get("/attendees/statistics", async (req, res) => {
  const pool = getPool();
  try {
    const [result] = await pool.query(`
      SELECT 
        COUNT(*) as total_attendees,
        SUM(CASE WHEN rsvp_status = 'ACCEPTED' THEN 1 ELSE 0 END) as accepted,
        SUM(CASE WHEN rsvp_status = 'DECLINED' THEN 1 ELSE 0 END) as declined,
        SUM(CASE WHEN rsvp_status = 'INVITED' THEN 1 ELSE 0 END) as pending,
        ROUND((SUM(CASE WHEN rsvp_status = 'ACCEPTED' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0)) * 100, 2) as acceptance_rate
      FROM attendees
    `);
    
    const [eventCount] = await pool.query(`SELECT COUNT(DISTINCT event_id) as event_count FROM attendees`);
    
    res.json({
      totalAttendees: result[0].total_attendees || 0,
      accepted: result[0].accepted || 0,
      declined: result[0].declined || 0,
      pending: result[0].pending || 0,
      acceptanceRate: parseFloat(result[0].acceptance_rate) || 0,
      averagePerEvent: eventCount[0].event_count > 0 ? Math.round(result[0].total_attendees / eventCount[0].event_count) : 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching attendee statistics" });
  }
});

reportsRouter.get("/attendees/by-event", async (req, res) => {
  const pool = getPool();
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.id as event_id,
        e.title,
        e.event_type,
        e.start_at,
        v.name as venue_name,
        COUNT(a.id) as total_invited,
        SUM(CASE WHEN a.rsvp_status = 'ACCEPTED' THEN 1 ELSE 0 END) as accepted,
        SUM(CASE WHEN a.rsvp_status = 'DECLINED' THEN 1 ELSE 0 END) as declined,
        ROUND((SUM(CASE WHEN a.rsvp_status = 'ACCEPTED' THEN 1 ELSE 0 END) / NULLIF(COUNT(a.id), 0)) * 100, 2) as acceptance_rate
      FROM events e
      LEFT JOIN attendees a ON e.id = a.event_id
      LEFT JOIN bookings b ON e.id = b.event_id
      LEFT JOIN venues v ON b.venue_id = v.id
      GROUP BY e.id, e.title, e.event_type, e.start_at, v.name
      HAVING total_invited > 0
      ORDER BY e.start_at DESC
      LIMIT 100
    `);
    res.json(rows.map(row => ({
      eventId: row.event_id,
      eventName: row.title,
      eventType: row.event_type,
      eventDate: row.start_at,
      venueName: row.venue_name || 'TBD',
      attendeeCount: row.total_invited || 0,
      accepted: row.accepted || 0,
      declined: row.declined || 0,
      acceptanceRate: parseFloat(row.acceptance_rate) || 0
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching attendees by event" });
  }
});

// Dashboard summary
reportsRouter.get("/dashboard/summary", async (req, res) => {
  const pool = getPool();
  try {
    const [users] = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'CUSTOMER'");
    const [events] = await pool.query("SELECT COUNT(*) as count FROM events WHERE status = 'CONFIRMED'");
    const [allEvents] = await pool.query("SELECT COUNT(*) as count FROM events");
    const [venues] = await pool.query("SELECT COUNT(*) as count FROM venues");
    const [vendors] = await pool.query("SELECT COUNT(*) as count FROM vendors");
    const [bookings] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'APPROVED' THEN total_price ELSE 0 END) as revenue
      FROM bookings
    `);
    const [attendees] = await pool.query("SELECT COUNT(*) as count FROM attendees");

    res.json({
      totalRevenue: parseFloat(bookings[0].revenue) || 0,
      totalBookings: bookings[0].total || 0,
      activeEvents: events[0].count || 0,
      totalUsers: users[0].count || 0,
      totalVenues: venues[0].count || 0,
      totalVendors: vendors[0].count || 0,
      pendingBookings: bookings[0].pending || 0,
      totalAttendees: attendees[0].count || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching dashboard summary" });
  }
});

module.exports = { reportsRouter };