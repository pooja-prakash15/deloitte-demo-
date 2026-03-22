import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";

type BookingRow = {
  id: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  totalPrice: number;
  decisionNote?: string | null;
  createdAt: string;
  eventId: number;
  eventTitle: string;
  startAt: string;
  endAt: string;
  venueName: string;
};

function StatusChip({ status }: { status: BookingRow["status"] }) {
  return <Chip size="small" color="primary" label={status} />;
}

export function MyBookings() {
  const { authHttp } = useAuth();
  const nav = useNavigate();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await authHttp.get(`${CORE_BASE_URL}/api/bookings`);
    setRows(res.data);
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load bookings"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approvedCount = useMemo(() => rows.filter((r) => r.status === "APPROVED").length, [rows]);

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="My Bookings"
        subtitle={`Track booking status. Approved bookings: ${approvedCount}`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ border: "1px solid #E5E7EB", backgroundColor: "#FFFFFF", overflow: "hidden" }}>
        <Table>
          <TableHead sx={{ backgroundColor: "#F9FAFB" }}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Event</TableCell>
              <TableCell>Venue</TableCell>
              <TableCell>Start</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Admin note</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} hover>
                <TableCell sx={{ color: "#1F2937" }}>{r.id}</TableCell>
                <TableCell sx={{ color: "#1F2937" }}>{r.eventTitle}</TableCell>
                <TableCell sx={{ color: "#1F2937" }}>{r.venueName}</TableCell>
                <TableCell sx={{ color: "#1F2937" }}>{new Date(r.startAt).toLocaleString()}</TableCell>
                <TableCell>
                  <StatusChip status={r.status} />
                </TableCell>
                <TableCell sx={{ color: "#1F2937" }}>{Number(r.totalPrice).toFixed(2)}</TableCell>
                <TableCell sx={{ color: "#6B7280" }}>{r.decisionNote ?? ""}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={r.status !== "APPROVED"}
                    onClick={() => nav(`/app/attendees/${r.eventId}`)}
                  >
                    Manage Attendees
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

