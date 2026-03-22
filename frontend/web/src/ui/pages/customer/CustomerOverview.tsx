import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { PageHeader } from "../../components/PageHeader";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";

export function CustomerOverview() {
  const nav = useNavigate();
  const { authHttp } = useAuth();
  const [stats, setStats] = useState<{ events: number; bookings: number } | null>(null);

  useEffect(() => {
    (async () => {
      const [events, bookings] = await Promise.all([
        authHttp.get(`${CORE_BASE_URL}/api/events`),
        authHttp.get(`${CORE_BASE_URL}/api/bookings`),
      ]);
      setStats({ events: events.data.length, bookings: bookings.data.length });
    })();
  }, [authHttp]);

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Customer Overview"
        subtitle="Create events, request bookings, and manage attendees after approval."
        right={
          <Button
            variant="contained"
            onClick={() => nav("/app/book")}
          >
            Book an Event
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 3,
        }}
      >
        {[
          { label: "My Events", value: stats?.events ?? "—" },
          { label: "My Bookings", value: stats?.bookings ?? "—" },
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
    </Stack>
  );
}