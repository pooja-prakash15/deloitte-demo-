import {
  AppBar,
  Avatar,
  Box,
  Button,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import EventNoteIcon from "@mui/icons-material/EventNote";
import PlaceIcon from "@mui/icons-material/Place";
import HandshakeIcon from "@mui/icons-material/Handshake";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import PeopleIcon from "@mui/icons-material/People";
import AssessmentIcon from "@mui/icons-material/Assessment";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../state/AuthContext";

function NavItem({
  to,
  icon,
  label,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Button
      component={NavLink}
      to={to}
      startIcon={icon}
      sx={{
        color: "#6B7280",
        textTransform: "none",
        fontSize: "0.9375rem",
        fontWeight: 500,
        px: 2,
        py: 1,
        borderRadius: 2,
        "&:hover": {
          backgroundColor: "#F3F4F6",
          color: "#1F2937",
        },
        "&.active": {
          color: "#7C3AED",
          backgroundColor: "#F3F4F6",
          fontWeight: 600,
        },
      }}
    >
      {label}
    </Button>
  );
}

export function DashboardLayout() {
  const { role, name, email, logout } = useAuth();
  const nav = useNavigate();

  const items =
    role === "ADMIN"
      ? [
          { to: "/admin", label: "Overview", icon: <DashboardIcon /> },
          { to: "/admin/venues", label: "Venues", icon: <PlaceIcon /> },
          { to: "/admin/vendors", label: "Vendors", icon: <HandshakeIcon /> },
          { to: "/admin/bookings", label: "Booking Requests", icon: <PendingActionsIcon /> },
          { to: "/admin/users", label: "Users", icon: <PeopleIcon /> },
          { to: "/admin/reports", label: "Reports", icon: <AssessmentIcon /> },
        ]
      : [
          { to: "/app", label: "Overview", icon: <DashboardIcon /> },
          { to: "/app/browse-venues", label: "Browse Venues", icon: <PlaceIcon /> },
          { to: "/app/events", label: "My Events", icon: <EventNoteIcon /> },
          { to: "/app/book", label: "Book Event", icon: <PendingActionsIcon /> },
          { to: "/app/bookings", label: "My Bookings", icon: <EventNoteIcon /> },
        ];

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: "#FFFFFF",
          borderBottom: "1px solid #E5E7EB",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", gap: 3 }}>
          <Typography 
            sx={{ 
              fontFamily: "'Righteous', cursive",
              fontWeight: 400,
              fontSize: "1.5rem",
              background: "linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "0.02em",
              textShadow: "0 2px 10px rgba(124, 58, 237, 0.2)",
              flexShrink: 0,
            }}
          >
            Purple Event Zen
          </Typography>
          
          <Stack 
            direction="row" 
            spacing={1} 
            sx={{ 
              flex: 1,
              justifyContent: "center",
              display: { xs: "none", md: "flex" },
            }}
          >
            {items.map((item) => (
              <NavItem 
                key={item.to} 
                to={item.to} 
                label={item.label} 
                icon={item.icon} 
              />
            ))}
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center" sx={{ flexShrink: 0 }}>
            <Box 
              sx={{ 
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 1,
              }}
            >
              <Avatar 
                sx={{ 
                  width: 32, 
                  height: 32, 
                  bgcolor: "#7C3AED",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                }}
              >
                {name?.[0]?.toUpperCase() ?? "U"}
              </Avatar>
              <Box>
                <Typography 
                  sx={{ 
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#1F2937",
                    lineHeight: 1.2,
                  }}
                >
                  {name ?? "User"}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: "#6B7280",
                    fontSize: "0.75rem",
                  }}
                >
                  {role}
                </Typography>
              </Box>
            </Box>
            <Button
              startIcon={<LogoutIcon />}
              sx={{ 
                color: "#6B7280",
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "#F3F4F6",
                  color: "#1F2937",
                },
              }}
              onClick={() => {
                logout();
                nav("/login", { replace: true });
              }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box 
        component="main"
        sx={{ 
          p: 4,
          backgroundColor: "#FFFFFF",
          minHeight: "calc(100vh - 64px)",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
