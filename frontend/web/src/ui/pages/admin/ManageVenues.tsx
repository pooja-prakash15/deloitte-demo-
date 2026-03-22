import {
  Alert,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";

type Venue = { id: number; name: string; location: string; capacity: number; basePrice: number };

export function ManageVenues() {
  const { authHttp } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState(100);
  const [basePrice, setBasePrice] = useState(10000);

  async function load() {
    const res = await authHttp.get(`${CORE_BASE_URL}/api/venues`);
    setVenues(res.data);
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load venues"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(venue: Venue) {
    setEditingId(venue.id);
    setName(venue.name);
    setLocation(venue.location);
    setCapacity(venue.capacity);
    setBasePrice(Number(venue.basePrice));
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setLocation("");
    setCapacity(100);
    setBasePrice(10000);
    setError(null);
  }

  async function saveVenue() {
    setError(null);
    try {
      if (editingId) {
        await authHttp.put(`${CORE_BASE_URL}/api/venues/${editingId}`, { name, location, capacity, basePrice });
      } else {
        await authHttp.post(`${CORE_BASE_URL}/api/venues`, { name, location, capacity, basePrice });
      }
      cancelEdit();
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? `Failed to ${editingId ? 'update' : 'create'} venue`);
    }
  }

  async function deleteVenue(id: number) {
    if (!confirm("Are you sure you want to delete this venue?")) return;
    setError(null);
    try {
      await authHttp.delete(`${CORE_BASE_URL}/api/venues/${id}`);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to delete venue");
    }
  }

  return (
    <Stack spacing={4}>
      <PageHeader title="Venues" subtitle="Admin: create and manage venues." />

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
              label="Venue name" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              fullWidth
            />
            <FormTextField 
              label="Location" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField
              label="Capacity"
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              fullWidth
            />
            <FormTextField
              label="Base price"
              type="number"
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value))}
              fullWidth
            />
            <Button
              variant="contained"
              onClick={saveVenue}
              sx={{
                minWidth: 170,
                py: 1.5,
              }}
            >
              {editingId ? "Update Venue" : "Add Venue"}
            </Button>
            {editingId && (
              <Button
                variant="outlined"
                onClick={cancelEdit}
                sx={{ 
                  minWidth: 120,
                  borderColor: "#D1D5DB",
                  color: "#6B7280",
                  "&:hover": {
                    borderColor: "#9CA3AF",
                    backgroundColor: "#F3F4F6",
                  },
                }}
              >
                Cancel
              </Button>
            )}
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
                Name
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Location
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Capacity
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Base price
              </TableCell>
              <TableCell 
                align="right"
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
            {venues.map((v) => (
              <TableRow 
                key={v.id} 
                hover 
                sx={{ 
                  bgcolor: editingId === v.id ? '#F3F4F6' : 'transparent',
                  "&:hover": {
                    backgroundColor: "#F9FAFB",
                  },
                }}
              >
                <TableCell sx={{ color: "#1F2937", borderBottom: "1px solid #E5E7EB" }}>
                  {v.name}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {v.location}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {v.capacity}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {Number(v.basePrice).toFixed(2)}
                </TableCell>
                <TableCell align="right" sx={{ borderBottom: "1px solid #E5E7EB" }}>
                  <IconButton
                    size="small"
                    onClick={() => startEdit(v)}
                    sx={{ 
                      color: '#7C3AED',
                      mr: 1,
                      "&:hover": {
                        backgroundColor: "#F3F4F6",
                      },
                    }}
                    title="Edit"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => deleteVenue(v.id)}
                    sx={{ 
                      color: '#EF4444',
                      "&:hover": {
                        backgroundColor: "#FEF2F2",
                      },
                    }}
                    title="Delete"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}