import {
  Box,
  Card,
  CardContent,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EventIcon from "@mui/icons-material/Event";
import PeopleIcon from "@mui/icons-material/People";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";

interface DashboardSummary {
  totalRevenue: number;
  totalBookings: number;
  activeEvents: number;
  totalUsers: number;
  totalVenues: number;
  totalVendors: number;
  pendingBookings: number;
  totalAttendees: number;
}

export function Reports() {
  const { authHttp } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [venuesData, setVenuesData] = useState<any>(null);
  const [eventsData, setEventsData] = useState<any>(null);
  const [bookingsData, setBookingsData] = useState<any>(null);
  const [usersData, setUsersData] = useState<any>(null);
  const [vendorsData, setVendorsData] = useState<any>(null);
  const [attendeesData, setAttendeesData] = useState<any>(null);

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  async function loadSummary() {
    try {
      const res = await authHttp.get(`${CORE_BASE_URL}/api/reports/dashboard/summary`);
      setSummary(res.data);
    } catch (error) {
      console.error("Failed to load summary:", error);
    }
  }

  async function loadTabData() {
    try {
      switch (activeTab) {
        case 1: // Revenue
          const revenueOverview = await authHttp.get(`${CORE_BASE_URL}/api/reports/revenue/overview`);
          const monthlyRevenue = await authHttp.get(`${CORE_BASE_URL}/api/reports/revenue/monthly`);
          setRevenueData({ overview: revenueOverview.data, monthly: monthlyRevenue.data });
          break;
        case 2: // Venues
          const venuePerformance = await authHttp.get(`${CORE_BASE_URL}/api/reports/venues/performance`);
          const venueUtilization = await authHttp.get(`${CORE_BASE_URL}/api/reports/venues/utilization`);
          setVenuesData({ performance: venuePerformance.data, utilization: venueUtilization.data });
          break;
        case 3: // Events
          const eventStats = await authHttp.get(`${CORE_BASE_URL}/api/reports/events/statistics`);
          const eventsByType = await authHttp.get(`${CORE_BASE_URL}/api/reports/events/by-type`);
          const eventsTimeline = await authHttp.get(`${CORE_BASE_URL}/api/reports/events/timeline`);
          setEventsData({ statistics: eventStats.data, byType: eventsByType.data, timeline: eventsTimeline.data });
          break;
        case 4: // Bookings
          const bookingStatus = await authHttp.get(`${CORE_BASE_URL}/api/reports/bookings/status-breakdown`);
          const recentBookings = await authHttp.get(`${CORE_BASE_URL}/api/reports/bookings/recent`);
          setBookingsData({ statusBreakdown: bookingStatus.data, recent: recentBookings.data });
          break;
        case 5: // Users
          const userStats = await authHttp.get(`${CORE_BASE_URL}/api/reports/users/statistics`);
          const userActivity = await authHttp.get(`${CORE_BASE_URL}/api/reports/users/activity`);
          const userTimeline = await authHttp.get(`${CORE_BASE_URL}/api/reports/users/registration-timeline`);
          setUsersData({ statistics: userStats.data, activity: userActivity.data, timeline: userTimeline.data });
          break;
        case 6: // Vendors
          const vendorUsage = await authHttp.get(`${CORE_BASE_URL}/api/reports/vendors/usage`);
          const vendorsByType = await authHttp.get(`${CORE_BASE_URL}/api/reports/vendors/by-service-type`);
          setVendorsData({ usage: vendorUsage.data, byType: vendorsByType.data });
          break;
        case 7: // Attendees
          const attendeeStats = await authHttp.get(`${CORE_BASE_URL}/api/reports/attendees/statistics`);
          const attendeesByEvent = await authHttp.get(`${CORE_BASE_URL}/api/reports/attendees/by-event`);
          setAttendeesData({ statistics: attendeeStats.data, byEvent: attendeesByEvent.data });
          break;
      }
    } catch (error) {
      console.error("Failed to load tab data:", error);
    }
  }

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <Stack spacing={4}>
      <PageHeader 
        title="Reports & Analytics" 
        subtitle="Comprehensive insights and analytics for your event management platform" 
      />

      {/* Summary Cards */}
      {summary && (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 3 }}>
          <Card sx={{ border: "1px solid #E5E7EB", borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <TrendingUpIcon sx={{ color: "#7C3AED" }} />
                  <Typography variant="body2" color="text.secondary">Total Revenue</Typography>
                </Stack>
                <Typography variant="h5" fontWeight={600}>
                  {formatCurrency(summary.totalRevenue)}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
          <Card sx={{ border: "1px solid #E5E7EB", borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <EventIcon sx={{ color: "#10B981" }} />
                  <Typography variant="body2" color="text.secondary">Active Events</Typography>
                </Stack>
                <Typography variant="h5" fontWeight={600}>{summary.activeEvents}</Typography>
              </Stack>
            </CardContent>
          </Card>
          <Card sx={{ border: "1px solid #E5E7EB", borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <PeopleIcon sx={{ color: "#F59E0B" }} />
                  <Typography variant="body2" color="text.secondary">Total Users</Typography>
                </Stack>
                <Typography variant="h5" fontWeight={600}>{summary.totalUsers}</Typography>
              </Stack>
            </CardContent>
          </Card>
          <Card sx={{ border: "1px solid #E5E7EB", borderRadius: 3 }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <LocationOnIcon sx={{ color: "#EF4444" }} />
                  <Typography variant="body2" color="text.secondary">Total Venues</Typography>
                </Stack>
                <Typography variant="h5" fontWeight={600}>{summary.totalVenues}</Typography>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Tabs */}
      <Paper sx={{ border: "1px solid #E5E7EB", borderRadius: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="Overview" />
          <Tab label="Revenue" />
          <Tab label="Venues" />
          <Tab label="Events" />
          <Tab label="Bookings" />
          <Tab label="Users" />
          <Tab label="Vendors" />
          <Tab label="Attendees" />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* Overview Tab */}
          {activeTab === 0 && summary && (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }, gap: 3 }}>
              <Card sx={{ border: "1px solid #E5E7EB" }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Quick Stats</Typography>
                  <Stack spacing={2} mt={2}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Total Bookings</Typography>
                      <Typography fontWeight={600}>{summary.totalBookings}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Pending Bookings</Typography>
                      <Chip label={summary.pendingBookings} size="small" color="warning" />
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Total Attendees</Typography>
                      <Typography fontWeight={600}>{summary.totalAttendees}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Total Vendors</Typography>
                      <Typography fontWeight={600}>{summary.totalVendors}</Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
              <Card sx={{ border: "1px solid #E5E7EB" }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Revenue Breakdown</Typography>
                  <Stack spacing={2} mt={2}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Total Revenue</Typography>
                      <Typography fontWeight={600} color="success.main">
                        {formatCurrency(summary.totalRevenue)}
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography color="text.secondary">Avg. per Booking</Typography>
                      <Typography fontWeight={600}>
                        {formatCurrency(summary.totalBookings > 0 ? summary.totalRevenue / summary.totalBookings : 0)}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          )}

          {/* Revenue Tab */}
          {activeTab === 1 && revenueData && (
            <Stack spacing={3}>
              <Card sx={{ border: "1px solid #E5E7EB" }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Revenue Overview</Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2, mt: 1 }}>
                    <Box>
                      <Typography color="text.secondary" variant="body2">Total Revenue</Typography>
                      <Typography variant="h6" color="success.main">
                        {formatCurrency(revenueData.overview.totalRevenue)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography color="text.secondary" variant="body2">Confirmed Revenue</Typography>
                      <Typography variant="h6">
                        {formatCurrency(revenueData.overview.confirmedRevenue)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography color="text.secondary" variant="body2">Average Booking Value</Typography>
                      <Typography variant="h6">
                        {formatCurrency(revenueData.overview.averageBookingValue)}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Month</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Bookings</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Revenue</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {revenueData.monthly.map((row: any) => (
                      <TableRow key={row.month} hover>
                        <TableCell>{row.month}</TableCell>
                        <TableCell align="right">{row.bookingCount}</TableCell>
                        <TableCell align="right">{formatCurrency(row.revenue)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Venues Tab */}
          {activeTab === 2 && venuesData && (
            <Stack spacing={3}>
              <Typography variant="h6">Venue Performance</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Venue</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Bookings</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Events</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Revenue</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Utilization</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {venuesData.performance.map((venue: any) => (
                      <TableRow key={venue.venueId} hover>
                        <TableCell>{venue.venueName}</TableCell>
                        <TableCell align="right">{venue.totalBookings}</TableCell>
                        <TableCell align="right">{venue.totalEvents}</TableCell>
                        <TableCell align="right">{formatCurrency(venue.totalRevenue)}</TableCell>
                        <TableCell align="right">
                          <Chip 
                            label={`${venue.utilizationRate}%`}
                            size="small"
                            color={venue.utilizationRate > 70 ? "success" : venue.utilizationRate > 40 ? "warning" : "default"}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Events Tab */}
          {activeTab === 3 && eventsData && (
            <Stack spacing={3}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 2 }}>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Total Events</Typography>
                    <Typography variant="h5">{eventsData.statistics.totalEvents}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Upcoming Events</Typography>
                    <Typography variant="h5">{eventsData.statistics.upcomingEvents}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Avg Attendees</Typography>
                    <Typography variant="h5">{eventsData.statistics.averageAttendees}</Typography>
                  </CardContent>
                </Card>
              </Box>

              <Typography variant="h6">Events by Type</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Event Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Count</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Total Attendees</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {eventsData.byType.map((type: any) => (
                      <TableRow key={type.eventType} hover>
                        <TableCell>
                          <Chip label={type.eventType || 'Unknown'} size="small" />
                        </TableCell>
                        <TableCell align="right">{type.eventCount}</TableCell>
                        <TableCell align="right">{type.totalAttendees}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Bookings Tab */}
          {activeTab === 4 && bookingsData && (
            <Stack spacing={3}>
              <Typography variant="h6">Booking Status Breakdown</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2 }}>
                {bookingsData.statusBreakdown.map((status: any) => (
                  <Card key={status.status} sx={{ border: "1px solid #E5E7EB" }}>
                    <CardContent>
                      <Chip 
                        label={status.status}
                        size="small"
                        color={
                          status.status === 'CONFIRMED' ? 'success' :
                          status.status === 'PENDING' ? 'warning' :
                          status.status === 'CANCELLED' ? 'error' : 'default'
                        }
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="h5">{status.count}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(status.totalRevenue)}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Box>

              <Typography variant="h6">Recent Bookings</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Event</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Venue</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bookingsData.recent.map((booking: any) => (
                      <TableRow key={booking.bookingId} hover>
                        <TableCell>{booking.eventName}</TableCell>
                        <TableCell>{booking.venueName}</TableCell>
                        <TableCell>{formatDate(booking.eventDate)}</TableCell>
                        <TableCell>
                          <Chip 
                            label={booking.status}
                            size="small"
                            color={
                              booking.status === 'CONFIRMED' ? 'success' :
                              booking.status === 'PENDING' ? 'warning' :
                              booking.status === 'CANCELLED' ? 'error' : 'default'
                            }
                          />
                        </TableCell>
                        <TableCell align="right">{formatCurrency(booking.totalCost)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Users Tab */}
          {activeTab === 5 && usersData && (
            <Stack spacing={3}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2 }}>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Total Users</Typography>
                    <Typography variant="h5">{usersData.statistics.totalUsers}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Active Users</Typography>
                    <Typography variant="h5">{usersData.statistics.activeUsers}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Customers</Typography>
                    <Typography variant="h5">{usersData.statistics.customerCount}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Admins</Typography>
                    <Typography variant="h5">{usersData.statistics.adminCount}</Typography>
                  </CardContent>
                </Card>
              </Box>

              <Typography variant="h6">User Activity</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Bookings</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Events</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Total Spent</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {usersData.activity.map((user: any) => (
                      <TableRow key={user.userId} hover>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell align="right">{user.totalBookings}</TableCell>
                        <TableCell align="right">{user.totalEvents}</TableCell>
                        <TableCell align="right">{formatCurrency(user.totalSpent)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Vendors Tab */}
          {activeTab === 6 && vendorsData && (
            <Stack spacing={3}>
              <Typography variant="h6">Vendor Usage</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Vendor</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Service Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Times Used</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Total Cost</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vendorsData.usage.map((vendor: any) => (
                      <TableRow key={vendor.vendorId} hover>
                        <TableCell>{vendor.vendorName}</TableCell>
                        <TableCell>
                          <Chip label={vendor.serviceType} size="small" />
                        </TableCell>
                        <TableCell align="right">{vendor.timesUsed}</TableCell>
                        <TableCell align="right">{formatCurrency(vendor.totalCost)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>

              <Typography variant="h6">Vendors by Service Type</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Service Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Vendor Count</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Total Bookings</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vendorsData.byType.map((type: any) => (
                      <TableRow key={type.serviceType} hover>
                        <TableCell>
                          <Chip label={type.serviceType} size="small" color="primary" />
                        </TableCell>
                        <TableCell align="right">{type.vendorCount}</TableCell>
                        <TableCell align="right">{type.totalBookings}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}

          {/* Attendees Tab */}
          {activeTab === 7 && attendeesData && (
            <Stack spacing={3}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 2 }}>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Total Attendees</Typography>
                    <Typography variant="h5">{attendeesData.statistics.totalAttendees}</Typography>
                  </CardContent>
                </Card>
                <Card sx={{ border: "1px solid #E5E7EB" }}>
                  <CardContent>
                    <Typography color="text.secondary" variant="body2">Avg per Event</Typography>
                    <Typography variant="h5">{attendeesData.statistics.averagePerEvent}</Typography>
                  </CardContent>
                </Card>
              </Box>

              <Typography variant="h6">Attendees by Event</Typography>
              <Paper sx={{ border: "1px solid #E5E7EB", overflow: "hidden", borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Event</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }} align="right">Attendee Count</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Venue</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {attendeesData.byEvent.map((event: any) => (
                      <TableRow key={event.eventId} hover>
                        <TableCell>{event.eventName}</TableCell>
                        <TableCell>{formatDate(event.eventDate)}</TableCell>
                        <TableCell align="right">
                          <Chip label={event.attendeeCount} size="small" color="primary" />
                        </TableCell>
                        <TableCell>{event.venueName}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            </Stack>
          )}
        </Box>
      </Paper>
    </Stack>
  );
}