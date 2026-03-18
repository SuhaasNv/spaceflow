import { Box, IconButton } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import { useNavigate } from "react-router-dom";
import { SignIn } from "@clerk/react";

const clerkAppearance = {
  variables: {
    colorPrimary: "#22C55E",
    colorBackground: "#0f172a",
    colorText: "#f8fafc",
    colorTextSecondary: "#94a3b8",
    colorInputBackground: "#1e293b",
    colorInputText: "#f8fafc",
    borderRadius: "12px",
    fontFamily: "inherit",
  },
  elements: {
    card: {
      background:
        "linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 41, 59, 0.7) 100%)",
      backdropFilter: "blur(24px) saturate(160%)",
      border: "1px solid rgba(148, 163, 184, 0.12)",
      boxShadow:
        "0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.03) inset, 0 0 40px rgba(20, 184, 166, 0.08)",
    },
    formButtonPrimary: {
      background: "linear-gradient(135deg, #22C55E 0%, #14B8A6 100%)",
      color: "#020617",
      fontWeight: 600,
    },
    footerActionLink: { color: "#22C55E" },
  },
};

export const Login = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: `
          radial-gradient(circle at 30% 40%, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 70% 60%, rgba(20, 184, 166, 0.12) 0%, transparent 50%),
          linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #312e81 50%, #0f766e 75%, #0f172a 100%)
        `,
        backgroundSize: "200% 200%",
        animation: "gradientShift 35s ease-in-out infinite",
        "@keyframes gradientShift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E")`,
          opacity: 0.25,
          pointerEvents: "none",
          mixBlendMode: "overlay",
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          p: 3,
        }}
      >
        <IconButton
          onClick={() => navigate("/")}
          sx={{
            color: "rgba(255, 255, 255, 0.7)",
            bgcolor: "rgba(255, 255, 255, 0.05)",
            border: "1px solid",
            borderColor: "rgba(148, 163, 184, 0.1)",
            backdropFilter: "blur(12px) saturate(160%)",
            transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
            "&:hover": {
              color: "rgba(255, 255, 255, 0.95)",
              bgcolor: "rgba(255, 255, 255, 0.1)",
              borderColor: "rgba(20, 184, 166, 0.3)",
              transform: "translateY(-1px)",
              boxShadow:
                "0 4px 12px rgba(0, 0, 0, 0.2), 0 0 20px rgba(20, 184, 166, 0.1)",
            },
          }}
          aria-label="Go to home page"
        >
          <HomeIcon />
        </IconButton>
      </Box>

      <SignIn
        routing="path"
        path="/login"
        signUpUrl="/signup"
        fallbackRedirectUrl="/app/dashboard"
        appearance={clerkAppearance}
      />
    </Box>
  );
};
