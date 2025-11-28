import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import ApplicantProfile from "./pages/ApplicantProfile";
import JobList from "./pages/JobList";
import JobDetails from "./pages/JobDetails";
import ApplicantApplications from "./pages/ApplicantApplications";


function ProtectedRoute({ children, role, roles }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const allowedRoles = roles || (role ? [role] : []);

  if (!user?.role) return <Navigate to="/" replace />;

  if (allowedRoles.length && !allowedRoles.includes(user.role))
    return <Navigate to="/" replace />;

  return children;
}


function AuthBlock({ children }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (user?.role) {
    if (user.role === "Applicant") return <Navigate to="/applicant-dashboard" replace />;
    if (user.role === "Employer") return <Navigate to="/employer-dashboard" replace />;
    if (user.role === "Admin") return <Navigate to="/admin-dashboard" replace />;
  }

  return children;
}


export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={
            <AuthBlock>
              <Login />
            </AuthBlock>
          }
        />

        <Route
          path="/signup"
          element={
            <AuthBlock>
              <Signup />
            </AuthBlock>
          }
        />

        <Route path="/jobs" element={<JobList />} />
        <Route path="/jobs/:id" element={<JobDetails />} />

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="Admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/applicant-dashboard"
          element={
            <ProtectedRoute role="Applicant">
              <ApplicantDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute role="Applicant">
              <ApplicantProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/applications"
          element={
            <ProtectedRoute role="Applicant">
              <ApplicantApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employer-dashboard"
          element={
            <ProtectedRoute role="Employer">
              <EmployerDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
