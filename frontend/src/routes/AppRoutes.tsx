import { Routes, Route, Navigate } from "react-router-dom";
import { HomePage } from "../pages/HomePage";
import { Dashboard } from "../pages/Dashboard";
import { Utilization } from "../pages/Utilization";
import { BookingUsage } from "../pages/BookingUsage";
import { Recommendations } from "../pages/Recommendations";
import { Patterns } from "../pages/Patterns";
import { Segments } from "../pages/Segments";
import { Snapshots } from "../pages/Snapshots";
import { Login } from "../pages/Login";
import { SignUpPage } from "../pages/SignUpPage";
import { BookSpace } from "../pages/BookSpace";
import { MyBookings } from "../pages/MyBookings";
import { Pricing } from "../pages/Pricing";
import { Onboarding } from "../pages/Onboarding";
import { RequireAuth } from "../auth/RequireAuth";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      {/* Clerk path-based routing requires the /* wildcard */}
      <Route path="/login/*" element={<Login />} />
      <Route path="/signup/*" element={<SignUpPage />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />

      <Route
        path="/app/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/app/book-space"
        element={
          <RequireAuth>
            <BookSpace />
          </RequireAuth>
        }
      />
      <Route
        path="/app/my-bookings"
        element={
          <RequireAuth>
            <MyBookings />
          </RequireAuth>
        }
      />
      <Route
        path="/app/utilization"
        element={
          <RequireAuth>
            <Utilization />
          </RequireAuth>
        }
      />
      <Route
        path="/app/booking-usage"
        element={
          <RequireAuth>
            <BookingUsage />
          </RequireAuth>
        }
      />
      <Route
        path="/app/recommendations"
        element={
          <RequireAuth>
            <Recommendations />
          </RequireAuth>
        }
      />
      <Route
        path="/app/patterns"
        element={
          <RequireAuth>
            <Patterns />
          </RequireAuth>
        }
      />
      <Route
        path="/app/segments"
        element={
          <RequireAuth>
            <Segments />
          </RequireAuth>
        }
      />
      <Route
        path="/app/snapshots"
        element={
          <RequireAuth>
            <Snapshots />
          </RequireAuth>
        }
      />

      {/* Legacy redirect shims */}
      <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/utilization" element={<Navigate to="/app/utilization" replace />} />
      <Route path="/booking-usage" element={<Navigate to="/app/booking-usage" replace />} />
      <Route path="/recommendations" element={<Navigate to="/app/recommendations" replace />} />
      <Route path="/patterns" element={<Navigate to="/app/patterns" replace />} />
      <Route path="/segments" element={<Navigate to="/app/segments" replace />} />
      <Route path="/snapshots" element={<Navigate to="/app/snapshots" replace />} />
    </Routes>
  );
};
