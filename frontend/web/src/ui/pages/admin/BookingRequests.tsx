import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";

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
  customerUserId: number;
  venueName: string;
};

function StatusChip({ status }: { status: BookingRow["status"] }) {
  return <Chip size="small" color="primary" label={status} />;
}

export function BookingRequests() {
  const { authHttp } = useAuth();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<BookingRow | null>(null);
  const [note, setNote] = useState("");

  async function load() {
    const res = await authHttp.get(`${CORE_BASE_URL}/api/bookings`);
    setRows(res.data);
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load bookings"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingCount = useMemo(() => rows.filter((r) => r.status === "PENDING").length, [rows]);

  async function decide(action: "approve" | "reject") {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      await authHttp.post(`${CORE_BASE_URL}/api/bookings/${selected.id}/${action}`, {
        decisionNote: note || null,
      });
      setOpen(false);
      setSelected(null);
      setNote("");
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Decision failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Booking Requests"
        subtitle={`Review and approve/reject customer bookings. Pending: ${pendingCount}`}
      />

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
                ID
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Event
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Venue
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
                Total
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
            {rows.map((r) => (
              <TableRow 
                key={r.id} 
                hover
                sx={{
                  "&:hover": {
                    backgroundColor: "#F9FAFB",
                  },
                }}
              >
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {r.id}
                </TableCell>
                <TableCell sx={{ color: "#1F2937", borderBottom: "1px solid #E5E7EB" }}>
                  {r.eventTitle}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {r.venueName}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB", fontSize: "0.875rem" }}>
                  {new Date(r.startAt).toLocaleString()}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB", fontSize: "0.875rem" }}>
                  {new Date(r.endAt).toLocaleString()}
                </TableCell>
                <TableCell sx={{ color: "#1F2937", borderBottom: "1px solid #E5E7EB", fontWeight: 600 }}>
                  {Number(r.totalPrice).toFixed(2)}
                </TableCell>
                <TableCell sx={{ borderBottom: "1px solid #E5E7EB" }}>
                  <StatusChip status={r.status} />
                </TableCell>
                <TableCell sx={{ borderBottom: "1px solid #E5E7EB" }}>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={r.status !== "PENDING"}
                      onClick={() => {
                        setSelected(r);
                        setOpen(true);
                      }}
                      sx={{
                        borderColor: "#7C3AED",
                        color: "#7C3AED",
                        "&:hover": {
                          borderColor: "#6D28D9",
                          backgroundColor: "#F3F4F6",
                        },
                        "&.Mui-disabled": {
                          borderColor: "#E5E7EB",
                          color: "#9CA3AF",
                        },
                      }}
                    >
                      Decide
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setSelected(null);
          setNote("");
        }}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: "1px solid #E5E7EB",
          },
        }}
      >
        <DialogTitle 
          sx={{ 
            fontWeight: 700,
            color: "#1F2937",
            borderBottom: "1px solid #E5E7EB",
          }}
        >
          Approve or Reject
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2}>
            <Typography sx={{ color: "#6B7280" }}>
              Booking #{selected?.id} — {selected?.eventTitle}
            </Typography>
            <FormTextField
              label="Decision note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: "1px solid #E5E7EB" }}>
          <Button
            onClick={() => {
              setOpen(false);
              setSelected(null);
              setNote("");
            }}
            sx={{
              color: "#6B7280",
              "&:hover": {
                backgroundColor: "#F3F4F6",
              },
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="outlined" 
            disabled={loading} 
            onClick={() => decide("reject")}
          >
            Reject
          </Button>
          <Button
            variant="contained"
            disabled={loading}
            onClick={() => decide("approve")}
          >
            Approve
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}