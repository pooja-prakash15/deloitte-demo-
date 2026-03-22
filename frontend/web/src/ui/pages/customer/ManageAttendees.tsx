import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SendIcon from "@mui/icons-material/Send";
import NotificationsIcon from "@mui/icons-material/Notifications";
import HistoryIcon from "@mui/icons-material/History";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import GroupAddIcon from "@mui/icons-material/GroupAdd";

type Attendee = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  rsvpStatus: "INVITED" | "ACCEPTED" | "DECLINED" | "MAYBE";
  invitedAt?: string | null;
  createdAt: string;
};

type Message = {
  id: number;
  messageType: string;
  subject: string;
  body: string;
  createdAt: string;
  attendeeName?: string;
  attendeeEmail?: string;
};

const rsvpStatusColors: Record<string, "default" | "success" | "error" | "warning" | "info"> = {
  INVITED: "default",
  ACCEPTED: "success",
  DECLINED: "error",
  MAYBE: "warning",
};

export function ManageAttendees() {
  const { eventId } = useParams();
  const eid = Number(eventId);
  const { authHttp } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [filteredAttendees, setFilteredAttendees] = useState<Attendee[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Add/Edit dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Bulk add dialog
  const [openBulkDialog, setOpenBulkDialog] = useState(false);
  const [bulkText, setBulkText] = useState("");

  // Invitation dialog
  const [openInviteDialog, setOpenInviteDialog] = useState(false);
  const [inviteSubject, setInviteSubject] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [selectedAttendees, setSelectedAttendees] = useState<number[]>([]);

  // Reminder dialog
  const [openReminderDialog, setOpenReminderDialog] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");

  // Message history dialog
  const [openHistoryDialog, setOpenHistoryDialog] = useState(false);

  async function loadAttendees() {
    try {
      const response = await authHttp.get(`${CORE_BASE_URL}/api/events/${eid}/attendees`);
      setAttendees(response.data);
      setFilteredAttendees(response.data);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to load attendees");
    }
  }

  async function loadMessages() {
    try {
      const response = await authHttp.get(`${CORE_BASE_URL}/api/events/${eid}/messages`);
      setMessages(response.data);
    } catch (e: any) {
      console.error("Failed to load messages:", e);
    }
  }

  useEffect(() => {
    if (!Number.isFinite(eid)) return;
    loadAttendees();
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eid]);

  useEffect(() => {
    if (filterStatus === "ALL") {
      setFilteredAttendees(attendees);
    } else {
      setFilteredAttendees(attendees.filter((a) => a.rsvpStatus === filterStatus));
    }
  }, [filterStatus, attendees]);

  function openAddDialog() {
    setEditingId(null);
    setName("");
    setEmail("");
    setPhone("");
    setOpenDialog(true);
  }

  function openEditDialog(attendee: Attendee) {
    setEditingId(attendee.id);
    setName(attendee.name);
    setEmail(attendee.email);
    setPhone(attendee.phone || "");
    setOpenDialog(true);
  }

  async function handleSaveAttendee() {
    setError(null);
    setSuccess(null);
    try {
      if (editingId) {
        await authHttp.put(`${CORE_BASE_URL}/api/attendees/${editingId}`, {
          name,
          email,
          phone: phone || null,
        });
        setSuccess("Attendee updated successfully");
      } else {
        await authHttp.post(`${CORE_BASE_URL}/api/events/${eid}/attendees`, {
          name,
          email,
          phone: phone || null,
        });
        setSuccess("Attendee added successfully");
      }
      setOpenDialog(false);
      await loadAttendees();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to save attendee");
    }
  }

  async function handleDeleteAttendee(id: number) {
    if (!confirm("Are you sure you want to delete this attendee?")) return;
    setError(null);
    setSuccess(null);
    try {
      await authHttp.delete(`${CORE_BASE_URL}/api/attendees/${id}`);
      setSuccess("Attendee deleted successfully");
      await loadAttendees();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to delete attendee");
    }
  }

  async function handleBulkAdd() {
    setError(null);
    setSuccess(null);
    const lines = bulkText
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const attendeesToAdd = lines
      .map((line) => {
        const parts = line.split(",").map((p) => p.trim());
        if (parts.length < 2) return null;
        return {
          name: parts[0],
          email: parts[1],
          phone: parts[2] || null,
        };
      })
      .filter((a) => a !== null);

    if (attendeesToAdd.length === 0) {
      setError("No valid attendees found. Format: Name, Email, Phone (optional)");
      return;
    }

    try {
      const response = await authHttp.post(`${CORE_BASE_URL}/api/events/${eid}/attendees/bulk`, {
        attendees: attendeesToAdd,
      });
      setSuccess(`Added ${response.data.created.length} attendees. ${response.data.errors.length} errors.`);
      setOpenBulkDialog(false);
      setBulkText("");
      await loadAttendees();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to bulk add attendees");
    }
  }

  async function handleSendInvitations() {
    setError(null);
    setSuccess(null);
    try {
      const payload: any = {};
      if (selectedAttendees.length > 0) {
        payload.attendeeIds = selectedAttendees;
      }
      if (inviteSubject) {
        payload.subject = inviteSubject;
      }
      if (inviteMessage) {
        payload.customMessage = inviteMessage;
      }

      const response = await authHttp.post(`${CORE_BASE_URL}/api/events/${eid}/invitations/send`, payload);
      setSuccess(`Invitations sent to ${response.data.sent} attendees!`);
      setOpenInviteDialog(false);
      setInviteSubject("");
      setInviteMessage("");
      setSelectedAttendees([]);
      await loadAttendees();
      await loadMessages();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to send invitations");
    }
  }

  async function handleSendReminders() {
    setError(null);
    setSuccess(null);
    try {
      const payload: any = { reminderType: "ONE_DAY" };
      if (reminderMessage) {
        payload.customMessage = reminderMessage;
      }

      const response = await authHttp.post(`${CORE_BASE_URL}/api/events/${eid}/reminders/send`, payload);
      setSuccess(`Reminders sent to ${response.data.sent} attendees!`);
      setOpenReminderDialog(false);
      setReminderMessage("");
      await loadMessages();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to send reminders");
    }
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Manage Attendees"
        subtitle="Add guests, send invitations, and track RSVPs for your event"
      />

      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert severity="success" onClose={() => setSuccess(null)}>{success}</Alert>}

      <Paper sx={{ p: 3, border: "1px solid #E5E7EB", backgroundColor: "#FFFFFF" }}>
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={openAddDialog}
          >
            Add Attendee
          </Button>
          <Button
            variant="outlined"
            startIcon={<GroupAddIcon />}
            onClick={() => setOpenBulkDialog(true)}
          >
            Bulk Import
          </Button>
          <Button
            variant="outlined"
            startIcon={<SendIcon />}
            onClick={() => setOpenInviteDialog(true)}
            disabled={attendees.length === 0}
          >
            Send Invitations
          </Button>
          <Button
            variant="outlined"
            startIcon={<NotificationsIcon />}
            onClick={() => setOpenReminderDialog(true)}
            disabled={attendees.length === 0}
          >
            Send Reminders
          </Button>
          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            onClick={() => setOpenHistoryDialog(true)}
          >
            Message History ({messages.length})
          </Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 3, border: "1px solid #E5E7EB", backgroundColor: "#FFFFFF" }}>
        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
          <Typography variant="h6" sx={{ color: "#1F2937", flexGrow: 1 }}>
            Attendees ({filteredAttendees.length})
          </Typography>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Filter by RSVP</InputLabel>
            <Select
              value={filterStatus}
              label="Filter by RSVP"
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <MenuItem value="ALL">All ({attendees.length})</MenuItem>
              <MenuItem value="INVITED">Invited ({attendees.filter((a) => a.rsvpStatus === "INVITED").length})</MenuItem>
              <MenuItem value="ACCEPTED">Accepted ({attendees.filter((a) => a.rsvpStatus === "ACCEPTED").length})</MenuItem>
              <MenuItem value="DECLINED">Declined ({attendees.filter((a) => a.rsvpStatus === "DECLINED").length})</MenuItem>
              <MenuItem value="MAYBE">Maybe ({attendees.filter((a) => a.rsvpStatus === "MAYBE").length})</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {filteredAttendees.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography color="text.secondary">No attendees yet. Click "Add Attendee" to get started.</Typography>
          </Box>
        ) : (
          <Box sx={{ border: "1px solid #E5E7EB", borderRadius: 1, overflow: "hidden" }}>
            <Table>
              <TableHead sx={{ backgroundColor: "#F9FAFB" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Phone</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>RSVP Status</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Invited At</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAttendees.map((attendee) => (
                  <TableRow key={attendee.id} hover>
                    <TableCell sx={{ color: "#1F2937" }}>{attendee.name}</TableCell>
                    <TableCell sx={{ color: "#1F2937" }}>{attendee.email}</TableCell>
                    <TableCell sx={{ color: "#6B7280" }}>{attendee.phone || "—"}</TableCell>
                    <TableCell>
                      <Chip
                        label={attendee.rsvpStatus}
                        size="small"
                        color={rsvpStatusColors[attendee.rsvpStatus]}
                      />
                    </TableCell>
                    <TableCell sx={{ color: "#6B7280" }}>
                      {attendee.invitedAt
                        ? new Date(attendee.invitedAt).toLocaleDateString()
                        : "Not sent"}
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEditDialog(attendee)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteAttendee(attendee.id)}
                          sx={{ color: "#EF4444" }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Paper>

      {/* Add/Edit Attendee Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Edit Attendee" : "Add Attendee"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSaveAttendee}
            variant="contained"
            disabled={!name || !email}
          >
            {editingId ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Import Dialog */}
      <Dialog open={openBulkDialog} onClose={() => setOpenBulkDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Bulk Import Attendees</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Enter one attendee per line in the format: Name, Email, Phone (optional)
            </Typography>
            <TextField
              multiline
              rows={10}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="John Doe, john@example.com, 555-1234&#10;Jane Smith, jane@example.com&#10;Bob Johnson, bob@example.com, 555-5678"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenBulkDialog(false)}>Cancel</Button>
          <Button onClick={handleBulkAdd} variant="contained">
            Import
          </Button>
        </DialogActions>
      </Dialog>

      {/* Send Invitations Dialog */}
      <Dialog open={openInviteDialog} onClose={() => setOpenInviteDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Send Invitations</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Send invitations to all attendees or leave fields empty to use default template.
            </Typography>
            <TextField
              label="Subject (optional)"
              value={inviteSubject}
              onChange={(e) => setInviteSubject(e.target.value)}
              fullWidth
              placeholder="You're Invited to [Event Name]"
            />
            <TextField
              label="Custom Message (optional)"
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              multiline
              rows={6}
              fullWidth
              placeholder="Leave empty to use default invitation template"
            />
            <Typography variant="body2" color="text.secondary">
              Invitations will be sent to {attendees.length} attendee(s) and logged in the console.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenInviteDialog(false)}>Cancel</Button>
          <Button onClick={handleSendInvitations} variant="contained" startIcon={<SendIcon />}>
            Send Invitations
          </Button>
        </DialogActions>
      </Dialog>

      {/* Send Reminders Dialog */}
      <Dialog open={openReminderDialog} onClose={() => setOpenReminderDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Send Reminders</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Send reminders to all attendees who haven't declined.
            </Typography>
            <TextField
              label="Custom Message (optional)"
              value={reminderMessage}
              onChange={(e) => setReminderMessage(e.target.value)}
              multiline
              rows={6}
              fullWidth
              placeholder="Leave empty to use default reminder template"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReminderDialog(false)}>Cancel</Button>
          <Button onClick={handleSendReminders} variant="contained" startIcon={<NotificationsIcon />}>
            Send Reminders
          </Button>
        </DialogActions>
      </Dialog>

      {/* Message History Dialog */}
      <Dialog open={openHistoryDialog} onClose={() => setOpenHistoryDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Message History</DialogTitle>
        <DialogContent>
          {messages.length === 0 ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <Typography color="text.secondary">No messages sent yet.</Typography>
            </Box>
          ) : (
            <Stack spacing={2} sx={{ mt: 1 }}>
              {messages.map((msg) => (
                <Paper
                  key={msg.id}
                  variant="outlined"
                  sx={{ p: 2, borderColor: "#E5E7EB", backgroundColor: "#F9FAFB" }}
                >
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        label={msg.messageType}
                        size="small"
                        color={msg.messageType === "INVITATION" ? "primary" : "warning"}
                      />
                      <Typography variant="body2" sx={{ color: "#6B7280" }}>
                        {new Date(msg.createdAt).toLocaleString()}
                      </Typography>
                    </Stack>
                    <Typography fontWeight={600} sx={{ color: "#1F2937" }}>
                      {msg.subject}
                    </Typography>
                    {msg.attendeeEmail && (
                      <Typography variant="body2" sx={{ color: "#6B7280" }}>
                        To: {msg.attendeeName} ({msg.attendeeEmail})
                      </Typography>
                    )}
                    <Divider />
                    <Typography
                      variant="body2"
                      sx={{ color: "#1F2937", whiteSpace: "pre-wrap" }}
                    >
                      {msg.body}
                    </Typography>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenHistoryDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}