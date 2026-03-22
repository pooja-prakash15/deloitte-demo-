import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

type Vendor = { 
  id: number; 
  name: string; 
  serviceType: string; 
  price: number; 
  contact?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  rating?: number | null;
  location?: string | null;
};

const serviceTypes = [
  "Catering",
  "Decoration",
  "Photography",
  "Videography",
  "DJ/Music",
  "Makeup",
  "Entertainment",
  "Event Planning",
  "Transportation",
];

export function ManageVendors() {
  const { authHttp } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [serviceType, setServiceType] = useState(serviceTypes[0]);
  const [price, setPrice] = useState(5000);
  const [contact, setContact] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState<number>(4.5);
  const [location, setLocation] = useState("Coimbatore");

  // Edit state
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  
  // Delete confirmation state
  const [deleteVendorId, setDeleteVendorId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Filter state
  const [filterServiceType, setFilterServiceType] = useState<string>("All");

  async function load() {
    const res = await authHttp.get(`${CORE_BASE_URL}/api/vendors`);
    if (Array.isArray(res.data)) {
        setVendors(res.data);
    } else {
        setVendors([]);
        setError("Invalid response data");
    }
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load vendors"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createVendor() {
    setError(null);
    try {
      await authHttp.post(`${CORE_BASE_URL}/api/vendors`, { 
        name, 
        serviceType, 
        price, 
        contact,
        imageUrl: imageUrl || null,
        description: description || null,
        rating: rating || null,
        location: location || null,
      });
      setName("");
      setContact("");
      setImageUrl("");
      setDescription("");
      setRating(4.5);
      setLocation("Coimbatore");
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to create vendor");
    }
  }

  function openEditDialog(vendor: Vendor) {
    setEditingVendor(vendor);
    setEditDialogOpen(true);
  }

  function closeEditDialog() {
    setEditingVendor(null);
    setEditDialogOpen(false);
  }

  async function updateVendor() {
    if (!editingVendor) return;
    setError(null);
    try {
      await authHttp.put(`${CORE_BASE_URL}/api/vendors/${editingVendor.id}`, {
        name: editingVendor.name,
        serviceType: editingVendor.serviceType,
        price: editingVendor.price,
        contact: editingVendor.contact || null,
        imageUrl: editingVendor.imageUrl || null,
        description: editingVendor.description || null,
        rating: editingVendor.rating || null,
        location: editingVendor.location || null,
      });
      closeEditDialog();
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to update vendor");
    }
  }

  function openDeleteDialog(vendorId: number) {
    setDeleteVendorId(vendorId);
    setDeleteDialogOpen(true);
  }

  function closeDeleteDialog() {
    setDeleteVendorId(null);
    setDeleteDialogOpen(false);
  }

  async function deleteVendor() {
    if (!deleteVendorId) return;
    setError(null);
    try {
      await authHttp.delete(`${CORE_BASE_URL}/api/vendors/${deleteVendorId}`);
      closeDeleteDialog();
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to delete vendor");
    }
  }

  // Group vendors by service type
  const vendorsByType = vendors.reduce((acc, vendor) => {
    const type = vendor.serviceType;
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(vendor);
    return acc;
  }, {} as Record<string, Vendor[]>);

  return (
    <Stack spacing={4}>
      <PageHeader title="Vendors" subtitle="Admin: create and manage vendors/services." />

      <Paper 
        sx={{ 
          p: 4, 
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
        }}
      >
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: "#1F2937" }}>
          Add New Vendor
        </Typography>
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
              label="Vendor name" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              fullWidth
            />
            <FormTextField
              label="Service type"
              select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              fullWidth
            >
              {serviceTypes.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField
              label="Price (₹)"
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              fullWidth
            />
            <FormTextField 
              label="Contact" 
              value={contact} 
              onChange={(e) => setContact(e.target.value)}
              placeholder="+91-9876543210"
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <FormTextField 
              label="Location" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Coimbatore"
              fullWidth
            />
            <FormTextField 
              label="Rating (0-5)" 
              type="number"
              inputProps={{ min: 0, max: 5, step: 0.1 }}
              value={rating} 
              onChange={(e) => setRating(Number(e.target.value))}
              fullWidth
            />
          </Stack>
          <FormTextField 
            label="Image URL" 
            value={imageUrl} 
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            fullWidth
          />
          <FormTextField 
            label="Description" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={3}
            placeholder="Brief description of the vendor services..."
            fullWidth
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              onClick={createVendor}
              sx={{
                minWidth: 170,
                py: 1.5,
              }}
            >
              Add Vendor
            </Button>
          </Box>
        </Stack>
      </Paper>

      {/* Filter Section */}
      <Paper 
        sx={{ 
          p: 3, 
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "#1F2937", minWidth: 120 }}>
            Filter by Type:
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", flex: 1 }}>
            <Chip
              label="All"
              onClick={() => setFilterServiceType("All")}
              sx={{
                backgroundColor: filterServiceType === "All" ? "#7C3AED" : "#F3F4F6",
                color: filterServiceType === "All" ? "#FFFFFF" : "#6B7280",
                fontWeight: 500,
                cursor: "pointer",
                "&:hover": {
                  backgroundColor: filterServiceType === "All" ? "#6D28D9" : "#E5E7EB",
                },
              }}
            />
            {serviceTypes.map((type) => (
              <Chip
                key={type}
                label={type}
                onClick={() => setFilterServiceType(type)}
                sx={{
                  backgroundColor: filterServiceType === type ? "#7C3AED" : "#F3F4F6",
                  color: filterServiceType === type ? "#FFFFFF" : "#6B7280",
                  fontWeight: 500,
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: filterServiceType === type ? "#6D28D9" : "#E5E7EB",
                  },
                }}
              />
            ))}
          </Box>
        </Stack>
      </Paper>

      {Object.entries(vendorsByType)
        .filter(([type]) => filterServiceType === "All" || type === filterServiceType)
        .map(([type, typeVendors]) => (
        <Box key={type}>
          <Typography 
            variant="h5" 
            sx={{ 
              mb: 3, 
              fontWeight: 600, 
              color: "#1F2937",
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            {type}
            <Chip 
              label={`${typeVendors.length} vendor${typeVendors.length !== 1 ? 's' : ''}`} 
              size="small"
              sx={{
                backgroundColor: "#F3F4F6",
                color: "#6B7280",
                fontWeight: 500,
              }}
            />
          </Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)", md: "repeat(4, 1fr)", lg: "repeat(5, 1fr)" }, gap: 1.5 }}>
            {typeVendors.map((vendor) => (
              <Card
                key={vendor.id}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid #E5E7EB",
                    borderRadius: 2,
                    overflow: "hidden",
                    transition: "all 0.2s ease-in-out",
                    position: "relative",
                    "&:hover": {
                      boxShadow: "0 6px 20px rgba(124, 58, 237, 0.15)",
                      transform: "translateY(-2px)",
                      borderColor: "#C4B5FD",
                      "& .vendor-actions": {
                        opacity: 1,
                      },
                    },
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <CardMedia
                      component="img"
                      height="100"
                      image={vendor.imageUrl || `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1540575467063-178a50c2df87' : '1511795409834-ef04bbd61622'}?w=400&h=300&fit=crop`}
                      alt={vendor.name}
                      sx={{
                        objectFit: "cover",
                      }}
                    />
                    <Box
                      className="vendor-actions"
                      sx={{
                        position: "absolute",
                        top: 6,
                        right: 6,
                        display: "flex",
                        gap: 0.5,
                        opacity: 0,
                        transition: "opacity 0.2s ease-in-out",
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() => openEditDialog(vendor)}
                        sx={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(8px)",
                          color: "#7C3AED",
                          width: 28,
                          height: 28,
                          "&:hover": {
                            backgroundColor: "#FFFFFF",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <EditIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => openDeleteDialog(vendor.id)}
                        sx={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(8px)",
                          color: "#EF4444",
                          width: 28,
                          height: 28,
                          "&:hover": {
                            backgroundColor: "#FFFFFF",
                            transform: "scale(1.1)",
                          },
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                  </Box>
                  <CardContent sx={{ flexGrow: 1, p: 1.5, pb: 1.5 }}>
                    <Stack spacing={1}>
                      <Box>
                        <Typography 
                          variant="subtitle2" 
                          sx={{ 
                            fontWeight: 600, 
                            color: "#1F2937",
                            mb: 0.25,
                            lineHeight: 1.3,
                            fontSize: "0.875rem",
                          }}
                        >
                          {vendor.name}
                        </Typography>
                        {vendor.rating !== null && vendor.rating !== undefined && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Rating 
                              value={vendor.rating} 
                              precision={0.1} 
                              readOnly 
                              size="small"
                              sx={{ fontSize: "0.875rem" }}
                            />
                            <Typography variant="caption" sx={{ color: "#6B7280", fontWeight: 500, fontSize: "0.7rem" }}>
                              {Number(vendor.rating).toFixed(1)}
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      {vendor.description && (
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: "#6B7280",
                            display: "-webkit-box",
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            lineHeight: 1.3,
                            fontSize: "0.7rem",
                          }}
                        >
                          {vendor.description}
                        </Typography>
                      )}

                      <Stack spacing={0.5}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <CurrencyRupeeIcon sx={{ fontSize: 14, color: "#7C3AED" }} />
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              color: "#7C3AED", 
                              fontWeight: 700,
                              fontSize: "0.875rem",
                            }}
                          >
                            ₹{Number(vendor.price).toLocaleString("en-IN")}
                          </Typography>
                        </Box>

                        {vendor.location && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <LocationOnIcon sx={{ fontSize: 12, color: "#9CA3AF" }} />
                            <Typography variant="caption" sx={{ color: "#6B7280", fontSize: "0.7rem" }}>
                              {vendor.location}
                            </Typography>
                          </Box>
                        )}

                        {vendor.contact && (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <PhoneIcon sx={{ fontSize: 12, color: "#9CA3AF" }} />
                            <Typography variant="caption" sx={{ color: "#6B7280", fontSize: "0.7rem" }}>
                              {vendor.contact}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
            ))}
          </Box>
        </Box>
      ))}

      {/* Edit Vendor Dialog */}
      <Dialog 
        open={editDialogOpen} 
        onClose={closeEditDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, color: "#1F2937" }}>
          Edit Vendor
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            {error && (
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
            )}
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormTextField
                label="Vendor name"
                value={editingVendor?.name || ""}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, name: e.target.value } : null
                  )
                }
                fullWidth
              />
              <FormTextField
                label="Service type"
                select
                value={editingVendor?.serviceType || ""}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, serviceType: e.target.value } : null
                  )
                }
                fullWidth
              >
                {serviceTypes.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </FormTextField>
            </Stack>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormTextField
                label="Price (₹)"
                type="number"
                value={editingVendor?.price || 0}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, price: Number(e.target.value) } : null
                  )
                }
                fullWidth
              />
              <FormTextField
                label="Contact"
                value={editingVendor?.contact || ""}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, contact: e.target.value } : null
                  )
                }
                placeholder="+91-9876543210"
                fullWidth
              />
            </Stack>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormTextField
                label="Location"
                value={editingVendor?.location || ""}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, location: e.target.value } : null
                  )
                }
                placeholder="Coimbatore"
                fullWidth
              />
              <FormTextField
                label="Rating (0-5)"
                type="number"
                inputProps={{ min: 0, max: 5, step: 0.1 }}
                value={editingVendor?.rating || 0}
                onChange={(e) =>
                  setEditingVendor(
                    editingVendor ? { ...editingVendor, rating: Number(e.target.value) } : null
                  )
                }
                fullWidth
              />
            </Stack>
            <FormTextField
              label="Image URL"
              value={editingVendor?.imageUrl || ""}
              onChange={(e) =>
                setEditingVendor(
                  editingVendor ? { ...editingVendor, imageUrl: e.target.value } : null
                )
              }
              placeholder="https://images.unsplash.com/..."
              fullWidth
            />
            <FormTextField
              label="Description"
              value={editingVendor?.description || ""}
              onChange={(e) =>
                setEditingVendor(
                  editingVendor ? { ...editingVendor, description: e.target.value } : null
                )
              }
              multiline
              rows={3}
              placeholder="Brief description of the vendor services..."
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={closeEditDialog} sx={{ color: "#6B7280" }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={updateVendor}>
            Update Vendor
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, color: "#1F2937" }}>
          Delete Vendor
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#6B7280" }}>
            Are you sure you want to delete this vendor? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2 }}>
          <Button onClick={closeDeleteDialog} sx={{ color: "#6B7280" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={deleteVendor}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
