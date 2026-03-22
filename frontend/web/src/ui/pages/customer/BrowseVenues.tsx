import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  Rating,
  TextField,
  MenuItem,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  FilterList,
  People,
  LocationOn,
  ViewList,
  Map as MapIcon,
  Star,
} from "@mui/icons-material";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { PageHeader } from "../../components/PageHeader";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";

// Fix Leaflet default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface Venue {
  id: number;
  name: string;
  location: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  basePrice: number;
  imageUrl: string;
  venueType: string;
  rating: number;
  amenities: string;
  description: string;
}

export function BrowseVenues() {
  const nav = useNavigate();
  const { authHttp } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [filteredVenues, setFilteredVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  
  // Filter states
  const [cityFilter, setCityFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [capacityFilter, setCapacityFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [venues, cityFilter, typeFilter, capacityFilter, priceFilter]);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const response = await authHttp.get(`${CORE_BASE_URL}/api/venues`);
      if (Array.isArray(response.data)) {
        setVenues(response.data);
        setFilteredVenues(response.data);
      } else {
        setError("Invalid response from server");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load venues");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = venues;

    if (cityFilter) {
      filtered = filtered.filter((v) => v.city === cityFilter);
    }

    if (typeFilter) {
      filtered = filtered.filter((v) => v.venueType === typeFilter);
    }

    if (capacityFilter) {
      const capacity = parseInt(capacityFilter);
      filtered = filtered.filter((v) => v.capacity >= capacity);
    }

    if (priceFilter) {
      const maxPrice = parseInt(priceFilter);
      filtered = filtered.filter((v) => v.basePrice <= maxPrice);
    }

    setFilteredVenues(filtered);
  };

  const handleClearFilters = () => {
    setCityFilter("");
    setTypeFilter("");
    setCapacityFilter("");
    setPriceFilter("");
  };

  const handleBookVenue = (venue: Venue) => {
    nav("/app/create-booking", {
      state: {
        venueId: venue.id,
        venueName: venue.name,
      },
    });
  };

  const cities = [...new Set(venues.map((v) => v.city))].filter(Boolean);
  const venueTypes = [...new Set(venues.map((v) => v.venueType))].filter(Boolean);

  // Calculate map center based on filtered venues
  const validMapVenues = filteredVenues.filter(v => v.latitude && v.longitude);
  const mapCenter: [number, number] = validMapVenues.length > 0
    ? [
        validMapVenues.reduce((sum, v) => sum + Number(v.latitude), 0) / validMapVenues.length,
        validMapVenues.reduce((sum, v) => sum + Number(v.longitude), 0) / validMapVenues.length,
      ]
    : [11.0168, 76.9558]; // Coimbatore default

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PageHeader title="Browse Event Venues" subtitle="Find the perfect venue for your event" />
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Browse Event Venues"
        subtitle={`${filteredVenues.length} venues available in Coimbatore`}
      />

      {/* Filters and View Toggle */}
      <Paper sx={{ p: 2, mb: 3, border: "1px solid #E5E7EB" }}>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap", mb: 2 }}>
          <FilterList sx={{ color: "#6B7280" }} />
          
          <TextField
            select
            size="small"
            label="City"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">All Cities</MenuItem>
            {cities.map((city) => (
              <MenuItem key={city} value={city}>
                {city}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Venue Type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All Types</MenuItem>
            {venueTypes.map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Capacity"
            value={capacityFilter}
            onChange={(e) => setCapacityFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="50">50+ Guests</MenuItem>
            <MenuItem value="100">100+ Guests</MenuItem>
            <MenuItem value="250">250+ Guests</MenuItem>
            <MenuItem value="500">500+ Guests</MenuItem>
            <MenuItem value="1000">1000+ Guests</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Max Price"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">Any</MenuItem>
            <MenuItem value="50000">₹50,000</MenuItem>
            <MenuItem value="100000">₹1,00,000</MenuItem>
            <MenuItem value="200000">₹2,00,000</MenuItem>
            <MenuItem value="500000">₹5,00,000</MenuItem>
          </TextField>

          {(cityFilter || typeFilter || capacityFilter || priceFilter) && (
            <Button onClick={handleClearFilters} sx={{ color: "#6B7280" }}>
              Clear All
            </Button>
          )}

          <Box sx={{ ml: "auto" }}>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, newMode) => newMode && setViewMode(newMode)}
              size="small"
            >
              <ToggleButton value="list">
                <ViewList sx={{ mr: 0.5 }} /> List
              </ToggleButton>
              <ToggleButton value="map">
                <MapIcon sx={{ mr: 0.5 }} /> Map
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>
      </Paper>

      {/* List View */}
      {viewMode === "list" && (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 2 }}>
          {filteredVenues.map((venue) => (
            <Card
              key={venue.id}
              sx={{
                border: "1px solid #E5E7EB",
                borderRadius: 2,
                overflow: "hidden",
                transition: "all 0.2s",
                "&:hover": {
                  boxShadow: "0 4px 12px rgba(124, 58, 237, 0.15)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              {/* Compact Image */}
              <Box sx={{ position: "relative", height: 160, overflow: "hidden" }}>
                <CardMedia
                  component="img"
                  height="160"
                  image={venue.imageUrl || "https://images.unsplash.com/photo-1519167758481-83f29da8c2aa?w=800"}
                  alt={venue.name}
                  sx={{ objectFit: "cover" }}
                />
                
                {/* Rating Badge */}
                {venue.rating > 0 && (
                  <Chip
                    icon={<Star sx={{ fontSize: 14 }} />}
                    label={Number(venue.rating).toFixed(1)}
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      fontWeight: 600,
                    }}
                  />
                )}
              </Box>

              <CardContent sx={{ p: 2 }}>
                {/* Venue Name & Type */}
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1rem", mb: 0.5, color: "#1F2937" }}>
                  {venue.name}
                </Typography>
                
                <Typography variant="caption" sx={{ color: "#7C3AED", fontWeight: 500, mb: 1, display: "block" }}>
                  {venue.venueType}
                </Typography>

                {/* Location */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1.5, color: "#6B7280" }}>
                  <LocationOn sx={{ fontSize: 16 }} />
                  <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
                    {venue.city}
                  </Typography>
                </Box>

                {/* Capacity & Price */}
                <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                  <Chip
                    icon={<People sx={{ fontSize: 16 }} />}
                    label={`${venue.capacity} guests`}
                    size="small"
                    sx={{ backgroundColor: "#F3F4F6", fontSize: "0.75rem" }}
                  />
                  <Chip
                    label={`₹${(venue.basePrice / 1000).toFixed(0)}k`}
                    size="small"
                    sx={{ backgroundColor: "#FEF3C7", color: "#92400E", fontSize: "0.75rem", fontWeight: 600 }}
                  />
                </Stack>

                {/* Amenities */}
                {venue.amenities && (
                  <Typography variant="caption" sx={{ color: "#9CA3AF", display: "block", mb: 1.5 }}>
                    {venue.amenities.split(',').slice(0, 3).join(' • ')}
                  </Typography>
                )}

                {/* Book Button */}
                <Button
                  variant="contained"
                  fullWidth
                  size="small"
                  onClick={() => handleBookVenue(venue)}
                  sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
                >
                  Book Venue
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Map View */}
      {viewMode === "map" && (
        <Paper sx={{ height: 600, overflow: "hidden", borderRadius: 2, border: "1px solid #E5E7EB" }}>
          <MapContainer
            center={mapCenter}
            zoom={12}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {filteredVenues.map((venue) => (
              venue.latitude && venue.longitude && (
                <Marker
                  key={venue.id}
                  position={[venue.latitude, venue.longitude]}
                >
                  <Popup>
                    <Box sx={{ minWidth: 200 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {venue.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#7C3AED", display: "block", mb: 0.5 }}>
                        {venue.venueType}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <People sx={{ fontSize: 14 }} />
                        <Typography variant="caption">{venue.capacity} guests</Typography>
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 600, color: "#1F2937", display: "block", mb: 1 }}>
                        ₹{venue.basePrice.toLocaleString()}
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        fullWidth
                        onClick={() => handleBookVenue(venue)}
                        sx={{ textTransform: "none", fontSize: "0.75rem" }}
                      >
                        Book Now
                      </Button>
                    </Box>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </Paper>
      )}

      {filteredVenues.length === 0 && (
        <Paper sx={{ p: 4, textAlign: "center", border: "1px solid #E5E7EB" }}>
          <Typography variant="h6" sx={{ color: "#6B7280", mb: 1 }}>
            No venues found
          </Typography>
          <Typography variant="body2" sx={{ color: "#9CA3AF", mb: 2 }}>
            Try adjusting your filters to see more results
          </Typography>
          <Button variant="outlined" onClick={handleClearFilters}>
            Clear Filters
          </Button>
        </Paper>
      )}
    </Box>
  );
}