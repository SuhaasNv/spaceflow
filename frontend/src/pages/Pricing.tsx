import {
  Box,
  Button,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useNavigate } from "react-router-dom";

const FREE_FEATURES = [
  "Unlimited space bookings",
  "Real-time utilization dashboard",
  "Gemini AI workspace recommendations",
  "Booking vs. usage analytics",
  "Behavioral pattern reports",
  "Up to 25 team members",
  "5 managed spaces",
  "Email support",
];

export const Pricing = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        py: 10,
        background: `
          radial-gradient(circle at 30% 40%, rgba(99, 102, 241, 0.12) 0%, transparent 50%),
          radial-gradient(circle at 70% 60%, rgba(20, 184, 166, 0.1) 0%, transparent 50%),
          linear-gradient(180deg, #020617 0%, #0f172a 50%, #020617 100%)
        `,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 20,
          left: 24,
        }}
      >
        <Button
          variant="text"
          onClick={() => navigate("/")}
          sx={{ color: "text.secondary", "&:hover": { color: "text.primary" } }}
        >
          ← Back to Home
        </Button>
      </Box>

      <Box sx={{ textAlign: "center", mb: 6, maxWidth: 600 }}>
        <Typography
          variant="h2"
          sx={{ fontWeight: 700, letterSpacing: "-0.03em", mb: 2 }}
        >
          Simple, honest pricing
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ fontSize: "1.1rem" }}>
          SpaceFlow is completely free during our MVP launch. No credit card required, no hidden fees.
        </Typography>
      </Box>

      <Box
        sx={(theme) => ({
          width: "100%",
          maxWidth: 440,
          p: 4,
          borderRadius: 4,
          background:
            "linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.8) 100%)",
          backdropFilter: "blur(20px)",
          border: `1px solid ${theme.palette.primary.main}66`,
          boxShadow: `0 0 60px rgba(34, 197, 94, 0.12), 0 20px 60px rgba(0,0,0,0.4)`,
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background:
              "linear-gradient(90deg, #22C55E 0%, #14B8A6 100%)",
          },
        })}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Free
            </Typography>
            <Typography variant="body2" color="text.secondary">
              For SMBs and coworking operators
            </Typography>
          </Box>
          <Chip
            label="Current Plan"
            size="small"
            color="primary"
            sx={{ fontWeight: 600 }}
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography
            component="span"
            sx={{ fontSize: "3.5rem", fontWeight: 800, letterSpacing: "-0.03em" }}
          >
            £0
          </Typography>
          <Typography component="span" color="text.secondary">
            {" "}/ month
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 4 }}>
          {FREE_FEATURES.map((feature) => (
            <Box key={feature} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <CheckIcon sx={{ fontSize: 18, color: "primary.main", flexShrink: 0 }} />
              <Typography variant="body2">{feature}</Typography>
            </Box>
          ))}
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={() => navigate("/signup")}
          sx={{
            background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
            color: "#020617",
            fontWeight: 700,
            py: 1.75,
            borderRadius: 999,
            fontSize: "1rem",
            "&:hover": { background: "linear-gradient(135deg, #16a34a 0%, #0f766e 100%)" },
          }}
        >
          Get Started Free
        </Button>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mt: 4, textAlign: "center", maxWidth: 400 }}
      >
        Pro and Enterprise tiers with advanced analytics, SSO, custom integrations, and dedicated support are coming soon.
      </Typography>
    </Box>
  );
};
