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
  Typography,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PeopleIcon from "@mui/icons-material/People";
import { bookingApi, Booking } from "../api/bookingApi";
import { useNavigate } from "react-router-dom";

const STATUS_COLORS: Record<string, "success" | "default" | "error" | "warning"> = {
  confirmed: "success",
  cancelled: "error",
};

function formatDatetime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatDuration(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  const fetchBookings = () => {
    setLoading(true);
    setError(null);
    bookingApi
      .getMyBookings()
      .then(setBookings)
      .catch(() =>
        setError("Failed to load your bookings. Make sure the booking service is running.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.cancelBooking(cancelTarget.bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.bookingId === cancelTarget.bookingId ? { ...b, status: "cancelled" } : b
        )
      );
      setCancelTarget(null);
    } catch {
      // Silent fail - will show on next load
    } finally {
      setCancelling(false);
    }
  };

  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" && new Date(b.endTime) > new Date()
  );
  const past = bookings.filter(
    (b) => b.status === "cancelled" || new Date(b.endTime) <= new Date()
  );

  const BookingCard = ({ booking }: { booking: Booking }) => {
    const isPast =
      booking.status === "cancelled" || new Date(booking.endTime) <= new Date();

    return (
      <Box
        sx={(theme) => ({
          p: 2.5,
          borderRadius: 2.5,
          bgcolor: "rgba(15, 23, 42, 0.9)",
          border: `1px solid ${theme.palette.divider}`,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          opacity: isPast ? 0.65 : 1,
        })}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {booking.spaceName ?? booking.spaceId}
          </Typography>
          <Chip
            label={booking.status}
            size="small"
            color={STATUS_COLORS[booking.status] ?? "default"}
            sx={{ textTransform: "capitalize" }}
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <CalendarTodayIcon sx={{ fontSize: 14, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              {formatDatetime(booking.startTime)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <AccessTimeIcon sx={{ fontSize: 14, color: "text.secondary" }} />
            <Typography variant="body2" color="text.secondary">
              {formatDuration(booking.startTime, booking.endTime)}
            </Typography>
          </Box>
          {booking.attendeeCount && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <PeopleIcon sx={{ fontSize: 14, color: "text.secondary" }} />
              <Typography variant="body2" color="text.secondary">
                {booking.attendeeCount} attendee{booking.attendeeCount !== 1 ? "s" : ""}
              </Typography>
            </Box>
          )}
        </Box>

        {booking.purpose && (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
            "{booking.purpose}"
          </Typography>
        )}

        {booking.status === "confirmed" && new Date(booking.endTime) > new Date() && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => setCancelTarget(booking)}
            sx={{ alignSelf: "flex-start", mt: 0.5 }}
          >
            Cancel Booking
          </Button>
        )}
      </Box>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            My Bookings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your upcoming and past space reservations.
          </Typography>
        </Box>
        <Button
          variant="contained"
          onClick={() => navigate("/app/book-space")}
          sx={{
            background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
            color: "#020617",
            fontWeight: 600,
            "&:hover": { background: "linear-gradient(135deg, #16a34a 0%, #0f766e 100%)" },
          }}
        >
          + New Booking
        </Button>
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

      {!loading && !error && bookings.length === 0 && (
        <Box
          sx={(theme) => ({
            p: 4,
            textAlign: "center",
            borderRadius: 3,
            border: `1px dashed ${theme.palette.divider}`,
          })}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            No bookings yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Book your first workspace to get started.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/app/book-space")}
            sx={{
              background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
              color: "#020617",
              fontWeight: 600,
            }}
          >
            Book a Space
          </Button>
        </Box>
      )}

      {!loading && !error && upcoming.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="overline" color="primary.light" sx={{ letterSpacing: "0.14em" }}>
            Upcoming
          </Typography>
          {upcoming.map((b) => (
            <BookingCard key={b.bookingId} booking={b} />
          ))}
        </Box>
      )}

      {!loading && !error && past.length > 0 && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {upcoming.length > 0 && <Divider />}
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: "0.14em" }}>
            Past & Cancelled
          </Typography>
          {past.map((b) => (
            <BookingCard key={b.bookingId} booking={b} />
          ))}
        </Box>
      )}

      {/* Confirm cancel dialog */}
      <Dialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        maxWidth="xs"
        PaperProps={{ sx: { bgcolor: "background.paper", borderRadius: 3 } }}
      >
        <DialogTitle>Cancel Booking?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to cancel this booking? This cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setCancelTarget(null)} disabled={cancelling}>
            Keep It
          </Button>
          <Button
            onClick={handleCancel}
            color="error"
            variant="contained"
            disabled={cancelling}
          >
            {cancelling ? <CircularProgress size={18} /> : "Cancel Booking"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
