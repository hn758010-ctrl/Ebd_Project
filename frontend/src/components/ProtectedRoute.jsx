import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Pages that need a logged-in user are wrapped in this.
// Not logged in -> login page. Admin page but not an admin -> home page.
function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default ProtectedRoute;
