import { Box, Paper, Stack, Typography } from "@mui/material";
import { PageHeader } from "../../components/PageHeader";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";

export function AdminOverview() {
  const { authHttp } = useAuth();
  const [stats, setStats] = useState<{ venues: number; vendors: number; events: number; bookings: number } | null>(
    null
  );

  useEffect(() => {
    (async () => {
      const [venues, vendors, events, bookings] = await Promise.all([
        authHttp.get(`${CORE_BASE_URL}/api/venues`),
        authHttp.get(`${CORE_BASE_URL}/api/vendors`),
        authHttp.get(`${CORE_BASE_URL}/api/events`),
        authHttp.get(`${CORE_BASE_URL}/api/bookings`),
      ]);
      setStats({
        venues: venues.data.length,
        vendors: vendors.data.length,
        events: events.data.length,
        bookings: bookings.data.length,
      });
    })();
  }, [authHttp]);

  return (
    <Stack spacing={4}>
      <PageHeader title="Admin Overview" subtitle="Manage venues, vendors, booking approvals, and users." />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 3,
        }}
      >
        {[
          { label: "Venues", value: stats?.venues ?? "—" },
          { label: "Vendors", value: stats?.vendors ?? "—" },
          { label: "Events", value: stats?.events ?? "—" },
          { label: "Bookings", value: stats?.bookings ?? "—" },
        ].map((c) => (
          <Paper 
            key={c.label} 
            sx={{ 
              p: 3, 
              border: "1px solid #E5E7EB",
              backgroundColor: "#FFFFFF",
              borderRadius: 3,
            }}
          >
            <Typography 
              sx={{ 
                color: "#6B7280",
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {c.label}
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                mt: 1,
                fontWeight: 700,
                color: "#1F2937",
              }}
            >
              {c.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper 
        sx={{ 
          p: 4, 
          border: "1px solid #E5E7EB",
          backgroundColor: "#FAFAFA",
          borderRadius: 3,
        }}
      >
        <Typography 
          sx={{ 
            fontWeight: 700,
            fontSize: "1.125rem",
            color: "#1F2937",
          }}
        >
          Quick demo checklist
        </Typography>
        <Typography 
          sx={{ 
            color: "#6B7280",
            mt: 1,
            lineHeight: 1.7,
          }}
        >
          Create venues/vendors → customer creates event + booking request → admin approves → customer adds attendees and
          sends invites (mock outbox).
        </Typography>
      </Paper>
    </Stack>
  );
}