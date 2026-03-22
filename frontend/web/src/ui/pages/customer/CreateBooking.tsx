import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Divider,
  TextField,
  Radio,
  RadioGroup,
  FormControl,
  FormLabel,
  alpha,
  Avatar,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { CORE_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Event as EventIcon,
  LocationOn,
  People,
  CalendarMonth,
  AccessTime,
  CheckCircle,
  Restaurant,
  MusicNote,
  Camera,
  LocalFlorist,
  CardGiftcard,
  ArrowBack,
  ArrowForward,
} from "@mui/icons-material";

type Venue = { 
  id: number; 
  name: string; 
  location: string; 
  capacity: number; 
  basePrice: number;
  description?: string;
  type?: string;
};

type Vendor = { 
  id: number; 
  name: string; 
  serviceType: string; 
  price: number;
  description?: string;
};

const steps = ['Event Details', 'Select Venue', 'Add Services', 'Review & Book'];

const eventTypes = [
  { value: 'wedding', label: 'Wedding', icon: '💒' },
  { value: 'corporate', label: 'Corporate Event', icon: '🏢' },
  { value: 'birthday', label: 'Birthday Party', icon: '🎂' },
  { value: 'conference', label: 'Conference', icon: '🎤' },
  { value: 'social', label: 'Social Gathering', icon: '🎉' },
  { value: 'other', label: 'Other', icon: '📅' },
];

const serviceIcons: Record<string, any> = {
  'Catering': Restaurant,
  'Music': MusicNote,
  'Photography': Camera,
  'Decoration': LocalFlorist,
  'default': CardGiftcard,
};

export function CreateBooking() {
  const { authHttp } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // Event details
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [expectedAttendees, setExpectedAttendees] = useState(100);
  const [eventDescription, setEventDescription] = useState("");

  // Selection
  const [venues, setVenues] = useState<Venue[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [venueId, setVenueId] = useState<number | null>(null);
  const [vendorIds, setVendorIds] = useState<number[]>([]);
  const [searchedVenues, setSearchedVenues] = useState(false);

  // Pre-populate venue from Browse Venues page
  useEffect(() => {
    const state = location.state as { venueId?: number; venueName?: string } | undefined;
    if (state?.venueId) {
      setVenueId(state.venueId);
    }
  }, [location.state]);

  useEffect(() => {
    authHttp
      .get(`${CORE_BASE_URL}/api/vendors`)
      .then((r) => setVendors(r.data))
      .catch(() => setError("Failed to load vendors"));
  }, [authHttp]);

  async function searchVenues() {
    setError(null);
    if (!startDate || !startTime || !endDate || !endTime) {
      setError("Please select start and end date/time");
      return;
    }

    const startAt = `${startDate} ${startTime}:00`;
    const endAt = `${endDate} ${endTime}:00`;

    try {
      const res = await authHttp.get(`${CORE_BASE_URL}/api/venues/availability/search`, {
        params: { startAt, endAt },
      });
      setVenues(res.data);
      setSearchedVenues(true);
      if (res.data.length > 0 && !venueId) {
        setVenueId(res.data[0].id);
      }
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to search availability");
    }
  }

  const selectedVenue = useMemo(() => venues.find((v) => v.id === venueId) ?? null, [venues, venueId]);
  const selectedVendors = useMemo(
    () => vendors.filter((v) => vendorIds.includes(v.id)),
    [vendors, vendorIds]
  );

  const total = useMemo(() => {
    const venuePrice = selectedVenue ? Number(selectedVenue.basePrice) : 0;
    const vendorSum = selectedVendors.reduce((acc, v) => acc + Number(v.price), 0);
    return venuePrice + vendorSum;
  }, [selectedVenue, selectedVendors]);

  async function submit() {
    setError(null);
    setLoading(true);
    try {
      const startAt = `${startDate} ${startTime}:00`;
      const endAt = `${endDate} ${endTime}:00`;

      const eventRes = await authHttp.post(`${CORE_BASE_URL}/api/events`, {
        title,
        eventType: eventType || null,
        description: eventDescription || null,
        startAt,
        endAt,
        expectedAttendees,
      });
      const eventId = eventRes.data.id;

      if (!venueId) throw new Error("Please select a venue");
      await authHttp.post(`${CORE_BASE_URL}/api/bookings`, {
        eventId,
        venueId,
        vendorIds,
      });

      nav("/app/bookings");
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e?.message ?? "Failed to create booking");
    } finally {
      setLoading(false);
    }
  }

  const handleNext = () => {
    if (activeStep === 0) {
      if (!title || !eventType || !startDate || !startTime || !endDate || !endTime) {
        setError("Please fill in all event details");
        return;
      }
    } else if (activeStep === 1) {
      if (!venueId) {
        setError("Please select a venue");
        return;
      }
    }
    setError(null);
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setError(null);
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const canProceedStep0 = title && eventType && startDate && startTime && endDate && endTime && expectedAttendees > 0;
  const canProceedStep1 = venueId !== null;

  return (
    <Box>
      <PageHeader
        title="Create Your Event Booking"
        subtitle="Plan your perfect event in a few simple steps"
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Stepper */}
      <Paper sx={{ p: 3, mb: 3, border: "1px solid #E5E7EB" }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Step Content */}
      <Box sx={{ minHeight: 400 }}>
        {/* Step 0: Event Details */}
        {activeStep === 0 && (
          <Paper sx={{ p: 4, border: "1px solid #E5E7EB" }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: "#1F2937" }}>
                  Tell us about your event
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B7280", mb: 3 }}>
                  Provide basic information about your event to help us find the perfect venue and services
                </Typography>
              </Box>

              <FormTextField
                label="Event Name"
                placeholder="e.g., Annual Company Gala, Sarah's Wedding"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                fullWidth
              />

              <Box>
                <FormLabel sx={{ mb: 1.5, display: "block", fontWeight: 600 }}>
                  Event Type
                </FormLabel>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" }, gap: 2 }}>
                  {eventTypes.map((type) => (
                    <Card
                      key={type.value}
                      sx={{
                        cursor: "pointer",
                        border: eventType === type.value ? "2px solid #7C3AED" : "1px solid #E5E7EB",
                        backgroundColor: eventType === type.value ? alpha("#7C3AED", 0.05) : "#FFFFFF",
                        transition: "all 0.2s",
                        "&:hover": {
                          borderColor: "#7C3AED",
                          transform: "translateY(-2px)",
                        },
                      }}
                      onClick={() => setEventType(type.value)}
                    >
                      <CardContent sx={{ textAlign: "center", p: 2 }}>
                        <Typography variant="h4" sx={{ mb: 1 }}>{type.icon}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
                          {type.label}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              </Box>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }, gap: 2 }}>
                <Box>
                  <FormLabel sx={{ mb: 1, display: "block", fontWeight: 600 }}>
                    Start Date & Time
                  </FormLabel>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      fullWidth
                      InputProps={{
                        startAdornment: <CalendarMonth sx={{ mr: 1, color: "#7C3AED" }} />,
                      }}
                    />
                    <TextField
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      sx={{ minWidth: 140 }}
                      InputProps={{
                        startAdornment: <AccessTime sx={{ mr: 1, color: "#7C3AED" }} />,
                      }}
                    />
                  </Stack>
                </Box>

                <Box>
                  <FormLabel sx={{ mb: 1, display: "block", fontWeight: 600 }}>
                    End Date & Time
                  </FormLabel>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      fullWidth
                      InputProps={{
                        startAdornment: <CalendarMonth sx={{ mr: 1, color: "#7C3AED" }} />,
                      }}
                    />
                    <TextField
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      sx={{ minWidth: 140 }}
                      InputProps={{
                        startAdornment: <AccessTime sx={{ mr: 1, color: "#7C3AED" }} />,
                      }}
                    />
                  </Stack>
                </Box>
              </Box>

              <Box>
                <FormLabel sx={{ mb: 1, display: "block", fontWeight: 600 }}>
                  Expected Number of Guests
                </FormLabel>
                <TextField
                  type="number"
                  value={expectedAttendees}
                  onChange={(e) => setExpectedAttendees(Number(e.target.value))}
                  fullWidth
                  InputProps={{
                    startAdornment: <People sx={{ mr: 1, color: "#7C3AED" }} />,
                  }}
                  inputProps={{ min: 1 }}
                />
              </Box>

              <FormTextField
                label="Event Description (Optional)"
                placeholder="Tell us more about your event..."
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
                multiline
                rows={3}
                fullWidth
              />
            </Stack>
          </Paper>
        )}

        {/* Step 1: Select Venue */}
        {activeStep === 1 && (
          <Stack spacing={3}>
            {!searchedVenues && (
              <Paper sx={{ p: 4, border: "1px solid #E5E7EB", textAlign: "center" }}>
                <LocationOn sx={{ fontSize: 64, color: "#7C3AED", mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Find Available Venues
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B7280", mb: 3 }}>
                  Search for venues available during your event dates
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  onClick={searchVenues}
                  startIcon={<LocationOn />}
                >
                  Search Available Venues
                </Button>
              </Paper>
            )}

            {searchedVenues && venues.length === 0 && (
              <Alert severity="warning">
                No venues available for the selected dates. Please try different dates or contact support.
              </Alert>
            )}

            {venues.length > 0 && (
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Available Venues ({venues.length})
                  </Typography>
                  <Button variant="outlined" size="small" onClick={searchVenues}>
                    Refresh Search
                  </Button>
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" }, gap: 3 }}>
                  {venues.map((venue) => {
                    const isSelected = venueId === venue.id;
                    return (
                      <Card
                        key={venue.id}
                        sx={{
                          cursor: "pointer",
                          border: isSelected ? "2px solid #7C3AED" : "1px solid #E5E7EB",
                          backgroundColor: isSelected ? alpha("#7C3AED", 0.02) : "#FFFFFF",
                          transition: "all 0.3s",
                          position: "relative",
                          "&:hover": {
                            borderColor: "#7C3AED",
                            transform: "translateY(-4px)",
                            boxShadow: "0 8px 16px rgba(124, 58, 237, 0.15)",
                          },
                        }}
                        onClick={() => setVenueId(venue.id)}
                      >
                        {isSelected && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: 16,
                              right: 16,
                              zIndex: 1,
                            }}
                          >
                            <CheckCircle sx={{ color: "#7C3AED", fontSize: 32 }} />
                          </Box>
                        )}
                        <CardContent sx={{ p: 3 }}>
                          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, pr: 5 }}>
                            {venue.name}
                          </Typography>
                          
                          <Stack spacing={1.5}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#6B7280" }}>
                              <LocationOn sx={{ fontSize: 18 }} />
                              <Typography variant="body2">{venue.location}</Typography>
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#6B7280" }}>
                              <People sx={{ fontSize: 18 }} />
                              <Typography variant="body2">
                                Capacity: Up to {venue.capacity} guests
                              </Typography>
                            </Box>

                            <Divider sx={{ my: 1 }} />

                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <Typography variant="body2" sx={{ color: "#6B7280" }}>
                                Base Price
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: 700, color: "#7C3AED" }}>
                                ₹{Number(venue.basePrice).toLocaleString()}
                              </Typography>
                            </Box>
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Box>
              </Box>
            )}
          </Stack>
        )}

        {/* Step 2: Add Services */}
        {activeStep === 2 && (
          <Paper sx={{ p: 4, border: "1px solid #E5E7EB" }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Enhance Your Event
                </Typography>
                <Typography variant="body2" sx={{ color: "#6B7280" }}>
                  Select additional services to make your event unforgettable
                </Typography>
              </Box>

              {vendors.length === 0 ? (
                <Alert severity="info">No vendors available at the moment.</Alert>
              ) : (
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 2 }}>
                  {vendors.map((vendor) => {
                    const checked = vendorIds.includes(vendor.id);
                    const IconComponent = serviceIcons[vendor.serviceType] || serviceIcons.default;
                    
                    return (
                      <Card
                        key={vendor.id}
                        sx={{
                          cursor: "pointer",
                          border: checked ? "2px solid #7C3AED" : "1px solid #E5E7EB",
                          backgroundColor: checked ? alpha("#7C3AED", 0.05) : "#FFFFFF",
                          transition: "all 0.2s",
                          "&:hover": {
                            borderColor: "#7C3AED",
                            transform: "translateY(-2px)",
                          },
                        }}
                        onClick={() => {
                          const next = checked
                            ? vendorIds.filter((x) => x !== vendor.id)
                            : [...vendorIds, vendor.id];
                          setVendorIds(next);
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: "flex", alignItems: "flex-start", mb: 2 }}>
                            <Avatar
                              sx={{
                                bgcolor: checked ? "#7C3AED" : alpha("#7C3AED", 0.1),
                                color: checked ? "white" : "#7C3AED",
                                mr: 2,
                              }}
                            >
                              <IconComponent />
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                {vendor.name}
                              </Typography>
                              <Chip
                                label={vendor.serviceType}
                                size="small"
                                sx={{ mt: 0.5, fontSize: "0.75rem" }}
                              />
                            </Box>
                            {checked && <CheckCircle sx={{ color: "#7C3AED" }} />}
                          </Box>
                          
                          <Divider sx={{ my: 1.5 }} />
                          
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography variant="body2" sx={{ color: "#6B7280" }}>
                              Service Fee
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: "#7C3AED" }}>
                              ₹{Number(vendor.price).toLocaleString()}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Box>
              )}

              {vendorIds.length > 0 && (
                <Alert severity="success" icon={<CheckCircle />}>
                  {vendorIds.length} service{vendorIds.length > 1 ? 's' : ''} selected
                </Alert>
              )}
            </Stack>
          </Paper>
        )}

        {/* Step 3: Review & Book */}
        {activeStep === 3 && (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" }, gap: 3 }}>
            <Box>
              <Paper sx={{ p: 4, border: "1px solid #E5E7EB", mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  Booking Summary
                </Typography>

                <Stack spacing={3}>
                  {/* Event Details */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: "#7C3AED" }}>
                      <EventIcon sx={{ fontSize: 18, verticalAlign: "middle", mr: 1 }} />
                      Event Information
                    </Typography>
                    <Stack spacing={1} sx={{ pl: 4 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" sx={{ color: "#6B7280" }}>Event Name:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{title}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" sx={{ color: "#6B7280" }}>Event Type:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {eventTypes.find(t => t.value === eventType)?.label}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" sx={{ color: "#6B7280" }}>Date & Time:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {startDate} {startTime} - {endDate} {endTime}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="body2" sx={{ color: "#6B7280" }}>Expected Guests:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{expectedAttendees}</Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Divider />

                  {/* Venue */}
                  {selectedVenue && (
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: "#7C3AED" }}>
                        <LocationOn sx={{ fontSize: 18, verticalAlign: "middle", mr: 1 }} />
                        Selected Venue
                      </Typography>
                      <Card variant="outlined" sx={{ pl: 4 }}>
                        <CardContent>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {selectedVenue.name}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#6B7280", mb: 1 }}>
                            {selectedVenue.location}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#6B7280" }}>
                            Capacity: {selectedVenue.capacity} guests
                          </Typography>
                        </CardContent>
                      </Card>
                    </Box>
                  )}

                  <Divider />

                  {/* Services */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, color: "#7C3AED" }}>
                      <CardGiftcard sx={{ fontSize: 18, verticalAlign: "middle", mr: 1 }} />
                      Selected Services ({selectedVendors.length})
                    </Typography>
                    {selectedVendors.length > 0 ? (
                      <Stack spacing={1} sx={{ pl: 4 }}>
                        {selectedVendors.map((vendor) => (
                          <Box key={vendor.id} sx={{ display: "flex", justifyContent: "space-between" }}>
                            <Typography variant="body2">
                              {vendor.name} ({vendor.serviceType})
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              ₹{Number(vendor.price).toLocaleString()}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    ) : (
                      <Typography variant="body2" sx={{ color: "#6B7280", pl: 4 }}>
                        No additional services selected
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </Paper>
            </Box>

            <Box>
              <Paper sx={{ p: 3, border: "2px solid #7C3AED", position: "sticky", top: 20 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  Price Breakdown
                </Typography>

                <Stack spacing={2}>
                  {selectedVenue && (
                    <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" sx={{ color: "#6B7280" }}>
                        Venue Fee
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ₹{Number(selectedVenue.basePrice).toLocaleString()}
                      </Typography>
                    </Box>
                  )}

                  {selectedVendors.map((vendor) => (
                    <Box key={vendor.id} sx={{ display: "flex", justifyContent: "space-between" }}>
                      <Typography variant="body2" sx={{ color: "#6B7280" }}>
                        {vendor.name}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ₹{Number(vendor.price).toLocaleString()}
                      </Typography>
                    </Box>
                  ))}

                  <Divider />

                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Total
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: "#7C3AED" }}>
                      ₹{Number(total).toLocaleString()}
                    </Typography>
                  </Box>

                  <Alert severity="info" sx={{ mt: 2 }}>
                    Your booking request will be sent for admin approval
                  </Alert>
                </Stack>
              </Paper>
            </Box>
          </Box>
        )}
      </Box>

      {/* Navigation Buttons */}
      <Paper sx={{ p: 3, mt: 3, border: "1px solid #E5E7EB" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
            startIcon={<ArrowBack />}
            sx={{ minWidth: 120 }}
          >
            Back
          </Button>

          {activeStep < steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowForward />}
              disabled={
                (activeStep === 0 && !canProceedStep0) ||
                (activeStep === 1 && !canProceedStep1)
              }
              sx={{ minWidth: 120 }}
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={submit}
              disabled={loading || !venueId}
              endIcon={<CheckCircle />}
              sx={{ minWidth: 180 }}
            >
              {loading ? "Submitting..." : "Submit Booking Request"}
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
}