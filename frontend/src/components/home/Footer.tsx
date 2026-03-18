import { Box, Typography, Link as MuiLink } from "@mui/material";
import { SectionContainer } from "../common/SectionContainer";
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        position: "relative",
        py: { xs: 6, md: 8 },
        borderTop: "1px solid",
        borderColor: "rgba(148, 163, 184, 0.1)",
        bgcolor: "transparent",
      }}
    >
      <SectionContainer>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "center", sm: "center" },
            justifyContent: "space-between",
            gap: 3,
            textAlign: { xs: "center", sm: "left" },
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: { xs: "0.875rem", md: "0.9375rem" },
              color: "text.secondary",
              fontWeight: 500,
              letterSpacing: "0.02em",
            }}
          >
            SpaceFlow — Smart Workspace Intelligence for SMBs
          </Typography>

          <Box
            sx={{
              display: "flex",
              gap: 3,
              flexWrap: "wrap",
              justifyContent: { xs: "center", sm: "flex-end" },
            }}
          >
            {[
              { label: "Pricing", to: "/pricing" },
              { label: "Sign Up", to: "/signup" },
              { label: "Sign In", to: "/login" },
            ].map(({ label, to }) => (
              <MuiLink
                key={to}
                component={Link}
                to={to}
                underline="hover"
                sx={{
                  fontSize: "0.875rem",
                  color: "text.secondary",
                  fontWeight: 500,
                  transition: "color 0.2s",
                  "&:hover": { color: "primary.light" },
                }}
              >
                {label}
              </MuiLink>
            ))}
          </Box>
        </Box>
      </SectionContainer>
    </Box>
  );
};
