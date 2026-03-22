import {
  Alert,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";

type EventRow = {
  id: number;
  title: string;
  eventType?: string | null;
  startAt: string;
  endAt: string;
  status: string;
};

export function MyEvents() {
  const { authHttp } = useAuth();
  const nav = useNavigate();
  const [rows, setRows] = useState<EventRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [expectedAttendees, setExpectedAttendees] = useState(100);

  async function load() {
    const res = await authHttp.get(`${CORE_BASE_URL}/api/events`);
    setRows(res.data);
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load events"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createEvent() {
    setError(null);
    try {
      await authHttp.post(`${CORE_BASE_URL}/api/events`, {
        title,
        eventType: eventType || null,
        description: null,
        startAt,
        endAt,
        expectedAttendees,
      });
      setTitle("");
      setEventType("");
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to create event");
    }
  }

  return (
    <Stack spacing={4}>
      <PageHeader title="My Events" subtitle="Create events (draft) before requesting bookings." />

      <Paper 
        sx={{ 
          p: 4, 
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
        }}
      >
        <Stack spacing={3}>
          {error ? (
            <Alert 
              severity="error"
              sx={{
                borderRadius: 2,
                backgroundColor: "#FEF2F2",
                color: "#991B1B",
                border: "1px solid #FEE2E2",
              }}
            >
              {error}
            </Alert>
          ) : null}
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField 
              label="Event title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
            />
            <FormTextField 
              label="Event type (optional)" 
              value={eventType} 
              onChange={(e) => setEventType(e.target.value)}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField
              label="Start (YYYY-MM-DD HH:mm:ss)"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              fullWidth
            />
            <FormTextField
              label="End (YYYY-MM-DD HH:mm:ss)"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField
              label="Expected attendees"
              type="number"
              value={expectedAttendees}
              onChange={(e) => setExpectedAttendees(Number(e.target.value))}
              fullWidth
            />
            <Button
              variant="contained"
              onClick={createEvent}
              sx={{
                minWidth: 170,
                py: 1.5,
              }}
            >
              Create Event
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper 
        sx={{ 
          border: "1px solid #E5E7EB", 
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Title
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Type
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Start
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                End
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Status
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((e) => (
              <TableRow 
                key={e.id} 
                hover
                sx={{
                  "&:hover": {
                    backgroundColor: "#F9FAFB",
                  },
                }}
              >
                <TableCell sx={{ color: "#1F2937", borderBottom: "1px solid #E5E7EB" }}>
                  {e.title}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {e.eventType ?? "—"}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB", fontSize: "0.875rem" }}>
                  {new Date(e.startAt).toLocaleString()}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB", fontSize: "0.875rem" }}>
                  {new Date(e.endAt).toLocaleString()}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {e.status}
                </TableCell>
                <TableCell sx={{ borderBottom: "1px solid #E5E7EB" }}>
                  <Button size="small" variant="outlined" onClick={() => nav(`/app/attendees/${e.id}`)}>
                    Attendees
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}