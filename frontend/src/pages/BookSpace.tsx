import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  MenuItem,
  Select,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import PeopleIcon from "@mui/icons-material/People";
import FloorIcon from "@mui/icons-material/Layers";
import { bookingApi, SpaceDto } from "../api/bookingApi";

const SPACE_TYPE_LABELS: Record<string, string> = {
  "meeting-room": "Meeting Room",
  desk: "Desk",
  "phone-booth": "Phone Booth",
  "collaboration-area": "Collaboration Area",
  office: "Office",
};

const SPACE_TYPE_COLORS: Record<string, "primary" | "secondary" | "info" | "success" | "warning"> = {
  "meeting-room": "primary",
  desk: "info",
  "phone-booth": "success",
  "collaboration-area": "warning",
  office: "secondary",
};

function toLocalDatetimeValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function roundUpToNextHour(d: Date): Date {
  const result = new Date(d);
  result.setMinutes(0, 0, 0);
  result.setHours(result.getHours() + 1);
  return result;
}

export const BookSpace = () => {
  const [spaces, setSpaces] = useState<SpaceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [selectedSpace, setSelectedSpace] = useState<SpaceDto | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const defaultStart = roundUpToNextHour(new Date());
  const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000);

  const [startTime, setStartTime] = useState(toLocalDatetimeValue(defaultStart));
  const [endTime, setEndTime] = useState(toLocalDatetimeValue(defaultEnd));
  const [purpose, setPurpose] = useState("");
  const [attendeeCount, setAttendeeCount] = useState<number>(1);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    bookingApi
      .getSpaces()
      .then(setSpaces)
      .catch(() => setError("Failed to load spaces. Make sure the booking service is running."))
      .finally(() => setLoading(false));
  }, []);

  const filteredSpaces =
    typeFilter === "all" ? spaces : spaces.filter((s) => s.type === typeFilter);

  const handleBook = (space: SpaceDto) => {
    setSelectedSpace(space);
    setBookingError(null);
    const now = roundUpToNextHour(new Date());
    setStartTime(toLocalDatetimeValue(now));
    setEndTime(toLocalDatetimeValue(new Date(now.getTime() + 60 * 60 * 1000)));
    setPurpose("");
    setAttendeeCount(1);
    setDialogOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedSpace) return;
    setBooking(true);
    setBookingError(null);
    try {
      await bookingApi.createBooking({
        spaceId: selectedSpace.id,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        purpose: purpose || undefined,
        attendeeCount,
      });
      setDialogOpen(false);
      setSuccessMsg(`${selectedSpace.name} booked successfully!`);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        "Booking failed. The slot may already be taken.";
      setBookingError(msg);
    } finally {
      setBooking(false);
    }
  };

  const spaceTypes = [...new Set(spaces.map((s) => s.type))];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
          Book a Space
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Find and reserve the right workspace for your team.
        </Typography>
      </Box>

      {/* Filter bar */}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
        <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
          Filter:
        </Typography>
        {["all", ...spaceTypes].map((type) => (
          <Chip
            key={type}
            label={type === "all" ? "All Spaces" : SPACE_TYPE_LABELS[type] ?? type}
            onClick={() => setTypeFilter(type)}
            color={typeFilter === type ? "primary" : "default"}
            variant={typeFilter === type ? "filled" : "outlined"}
            size="small"
            sx={{ cursor: "pointer" }}
          />
        ))}
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && filteredSpaces.length === 0 && (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography color="text.secondary">No spaces found.</Typography>
        </Box>
      )}

      {!loading && !error && (
        <Grid container spacing={2.5}>
          {filteredSpaces.map((space) => (
            <Grid item xs={12} sm={6} lg={4} key={space.id}>
              <Box
                sx={(theme) => ({
                  p: 3,
                  borderRadius: 3,
                  bgcolor: "rgba(15, 23, 42, 0.9)",
                  border: `1px solid ${theme.palette.divider}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  height: "100%",
                  transition: theme.transitions.create(["box-shadow", "transform", "border-color"]),
                  "&:hover": {
                    boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
                    transform: "translateY(-2px)",
                    borderColor: theme.palette.primary.dark,
                  },
                })}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, flex: 1, mr: 1 }}>
                    {space.name}
                  </Typography>
                  <Chip
                    label={SPACE_TYPE_LABELS[space.type] ?? space.type}
                    size="small"
                    color={SPACE_TYPE_COLORS[space.type] ?? "default"}
                    sx={{ flexShrink: 0 }}
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                  {space.description}
                </Typography>

                <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <PeopleIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                    <Typography variant="caption" color="text.secondary">
                      Up to {space.capacity}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <FloorIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                    <Typography variant="caption" color="text.secondary">
                      {space.floor}
                    </Typography>
                  </Box>
                </Box>

                {space.amenities && (
                  <>
                    <Divider />
                    <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                      {space.amenities.split(",").map((a) => (
                        <Chip
                          key={a.trim()}
                          label={a.trim()}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.65rem", height: 22 }}
                        />
                      ))}
                    </Box>
                  </>
                )}

                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => handleBook(space)}
                  startIcon={<MeetingRoomIcon />}
                  sx={{
                    mt: "auto",
                    background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
                    color: "#020617",
                    fontWeight: 600,
                    "&:hover": {
                      background: "linear-gradient(135deg, #16a34a 0%, #0f766e 100%)",
                    },
                  }}
                >
                  Book Now
                </Button>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Booking dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Book {selectedSpace?.name}
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: "8px !important" }}>
          {bookingError && (
            <Alert severity="error" sx={{ borderRadius: 2 }}>
              {bookingError}
            </Alert>
          )}

          <TextField
            label="Start Time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="End Time"
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Purpose (optional)"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g. Sprint planning, Client meeting"
            fullWidth
          />
          <TextField
            label="Number of attendees"
            type="number"
            value={attendeeCount}
            onChange={(e) => setAttendeeCount(Math.max(1, parseInt(e.target.value) || 1))}
            inputProps={{ min: 1, max: selectedSpace?.capacity ?? 50 }}
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined" disabled={booking}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmBooking}
            variant="contained"
            disabled={booking || !startTime || !endTime}
            sx={{
              background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
              color: "#020617",
              fontWeight: 600,
            }}
          >
            {booking ? <CircularProgress size={20} /> : "Confirm Booking"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!successMsg}
        autoHideDuration={4000}
        onClose={() => setSuccessMsg(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" onClose={() => setSuccessMsg(null)} sx={{ borderRadius: 2 }}>
          {successMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
};
