
import React from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import AppSidebar from "./components/layout/AppSidebar";
import AppHeader from "./components/layout/AppHeader";

import DashboardPage from "./pages/DashboardPage";
import MyTasksPage from "./pages/MyTasksPage";
import SubjectsPage from "./pages/SubjectsPage";
import AssignmentsPage from "./pages/AssignmentPage";
import CalendarPage from "./pages/CalendarPage";
import GroupsPage from "./pages/GroupsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";
import { useAuth } from "./context/useAuth";
import GroupDetailsPage from "./pages/GroupDetailsPage";

// Protect workspace routes.
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">
          Restoring your session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// Shared layout for authenticated pages.
function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AppSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <AppHeader onMenuClick={() => setSidebarOpen(true)} />

        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected workspace routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            <Route path="/settings" element={<SettingsPage />} />

            <Route
              path="/tasks"
              element={<MyTasksPage />}
            />

            <Route
              path="/subjects"
              element={<SubjectsPage />}
            />

            <Route
              path="/assignments"
              element={<AssignmentsPage />}
            />

            <Route
              path="/calendar"
              element={<CalendarPage />}
            />

            <Route
              path="/groups"
              element={<GroupsPage />}
            />

            <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
          </Route>
        </Route>

        {/* Default routes */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
