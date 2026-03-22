import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./state/AuthContext";
import { AuthShell } from "./ui/AuthShell";
import { LoginPage } from "./ui/pages/LoginPage";
import { RegisterPage } from "./ui/pages/RegisterPage";
import { DashboardLayout } from "./ui/layout/DashboardLayout";
import { AdminOverview } from "./ui/pages/admin/AdminOverview";
import { ManageVenues } from "./ui/pages/admin/ManageVenues";
import { ManageVendors } from "./ui/pages/admin/ManageVendors";
import { BookingRequests } from "./ui/pages/admin/BookingRequests";
import { UsersAdmin } from "./ui/pages/admin/UsersAdmin";
import { Reports } from "./ui/pages/admin/Reports";
import { CustomerOverview } from "./ui/pages/customer/CustomerOverview";
import { MyEvents } from "./ui/pages/customer/MyEvents";
import { CreateBooking } from "./ui/pages/customer/CreateBooking";
import { MyBookings } from "./ui/pages/customer/MyBookings";
import { ManageAttendees } from "./ui/pages/customer/ManageAttendees";
import { BrowseVenues } from "./ui/pages/customer/BrowseVenues";

export default function App() {
  const { token, role } = useAuth();

  if (!token) {
    return (
      <AuthShell>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthShell>
    );
  }

  const home = role === "ADMIN" ? "/admin" : "/app";

  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} replace />} />

      <Route element={<DashboardLayout />}>
        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/venues" element={<ManageVenues />} />
        <Route path="/admin/vendors" element={<ManageVendors />} />
        <Route path="/admin/bookings" element={<BookingRequests />} />
        <Route path="/admin/users" element={<UsersAdmin />} />
        <Route path="/admin/reports" element={<Reports />} />

        <Route path="/app" element={<CustomerOverview />} />
        <Route path="/app/events" element={<MyEvents />} />
        <Route path="/app/browse-venues" element={<BrowseVenues />} />
        <Route path="/app/book" element={<CreateBooking />} />
        <Route path="/app/bookings" element={<MyBookings />} />
        <Route path="/app/attendees/:eventId" element={<ManageAttendees />} />
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
