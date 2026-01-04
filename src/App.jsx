import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/useAuth";
import ProtectedRoute from "./auth/ProtectedRoute";
import Shell from "./components/Shell";

import Login from "./pages/Login";
import Register from "./pages/Register";

import FindWork from "./pages/FindWork";
import Saved from "./pages/Saved";
import Applied from "./pages/Applied";
import JobDetails from "./pages/JobDetails";
import Profile from "./pages/Profile";

import PostJob from "./pages/PostJob";
import MyJobs from "./pages/MyJobs";
import Applicants from "./pages/Applicants";

export default function App() {
  const auth = useAuth();
  const user = auth.user;

  if (auth.loading) return <div className="app-shell grid place-items-center text-sm text-slate-600">Loading...</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login auth={auth} />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register auth={auth} />} />

      {/* Freelancer routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute user={user}>
            <Shell user={user} onLogout={auth.logout}>
              {user?.role === "freelancer" ? <FindWork /> : <Navigate to="/post-job" replace />}
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/jobs/:id"
        element={
          <ProtectedRoute user={user} role="freelancer">
            <Shell user={user} onLogout={auth.logout}>
              <JobDetails />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/saved"
        element={
          <ProtectedRoute user={user} role="freelancer">
            <Shell user={user} onLogout={auth.logout}>
              <Saved />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/applied"
        element={
          <ProtectedRoute user={user} role="freelancer">
            <Shell user={user} onLogout={auth.logout}>
              <Applied />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute user={user} role="freelancer">
            <Shell user={user} onLogout={auth.logout}>
              <Profile />
            </Shell>
          </ProtectedRoute>
        }
      />

      {/* Client routes */}
      <Route
        path="/post-job"
        element={
          <ProtectedRoute user={user} role="client">
            <Shell user={user} onLogout={auth.logout}>
              <PostJob />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-jobs"
        element={
          <ProtectedRoute user={user} role="client">
            <Shell user={user} onLogout={auth.logout}>
              <MyJobs />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route
        path="/job/:jobId/applicants"
        element={
          <ProtectedRoute user={user} role="client">
            <Shell user={user} onLogout={auth.logout}>
              <Applicants />
            </Shell>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
    </Routes>
  );
}
