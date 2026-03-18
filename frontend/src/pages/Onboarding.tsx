import { Box, Button, Chip, Typography } from "@mui/material";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  {
    icon: MeetingRoomIcon,
    step: "01",
    title: "Book your first space",
    description:
      "Head to 'Book a Space' to reserve a meeting room, desk, or phone booth. All bookings are instant — no approval needed.",
    action: { label: "Book a Space", to: "/app/book-space" },
  },
  {
    icon: AnalyticsIcon,
    step: "02",
    title: "Explore your analytics",
    description:
      "Check the Dashboard to see real-time utilization, booking patterns, and how your workspace is actually being used.",
    action: { label: "Go to Dashboard", to: "/app/dashboard" },
  },
  {
    icon: LightbulbIcon,
    step: "03",
    title: "Ask the AI for insights",
    description:
      "Visit the AI Recommendations page to get Gemini-powered suggestions on how to optimise your workspace usage and reduce costs.",
    action: { label: "See Recommendations", to: "/app/recommendations" },
  },
];

export const Onboarding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const firstName = user?.email?.split("@")[0] ?? "there";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        py: 8,
        background: `
          radial-gradient(circle at 30% 30%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
          radial-gradient(circle at 70% 70%, rgba(20, 184, 166, 0.08) 0%, transparent 50%),
          linear-gradient(180deg, #020617 0%, #0f172a 50%, #020617 100%)
        `,
      }}
    >
      <Box sx={{ textAlign: "center", mb: 6, maxWidth: 600 }}>
        <Chip
          label="Welcome to SpaceFlow"
          color="primary"
          size="small"
          sx={{ mb: 2, fontWeight: 600 }}
        />
        <Typography
          variant="h3"
          sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 1.5 }}
        >
          Hi, {firstName}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: "1.1rem" }}>
          Your workspace is ready. Here's how to get the most out of SpaceFlow in the first few minutes.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
          width: "100%",
          maxWidth: 560,
        }}
      >
        {STEPS.map(({ icon: Icon, step, title, description, action }) => (
          <Box
            key={step}
            sx={(theme) => ({
              p: 3,
              borderRadius: 3,
              bgcolor: "rgba(15, 23, 42, 0.85)",
              border: `1px solid ${theme.palette.divider}`,
              display: "flex",
              gap: 2.5,
              alignItems: "flex-start",
              transition: theme.transitions.create(["border-color", "box-shadow"]),
              "&:hover": {
                borderColor: theme.palette.primary.dark,
                boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              },
            })}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: "rgba(34, 197, 94, 0.1)",
                border: "1px solid rgba(34, 197, 94, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon sx={{ color: "primary.main", fontSize: 24 }} />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="caption"
                color="primary.light"
                sx={{ fontWeight: 700, letterSpacing: "0.1em" }}
              >
                STEP {step}
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mt: 0.25, mb: 0.75 }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.6 }}>
                {description}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate(action.to)}
                sx={{
                  borderColor: "rgba(34, 197, 94, 0.3)",
                  color: "primary.light",
                  "&:hover": { borderColor: "primary.main", bgcolor: "rgba(34, 197, 94, 0.06)" },
                }}
              >
                {action.label}
              </Button>
            </Box>
          </Box>
        ))}
      </Box>

      <Button
        variant="contained"
        size="large"
        onClick={() => navigate("/app/dashboard")}
        sx={{
          mt: 5,
          background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
          color: "#020617",
          fontWeight: 700,
          py: 1.75,
          px: 5,
          borderRadius: 999,
          "&:hover": { background: "linear-gradient(135deg, #16a34a 0%, #0f766e 100%)" },
        }}
      >
        Go to Dashboard
      </Button>
    </Box>
  );
};
