import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import ErrorPage from "../features/Errors/Errors";
import PageLoader from "./PageLoader";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <ErrorPage errNumber="403" />;
  }

  return children;
}

export default ProtectedRoute;
