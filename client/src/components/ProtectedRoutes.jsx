
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { useLoadUserQuery } from "@/features/api/authApi";

export const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated } = useSelector((store) => store.auth);
  const { isLoading } = useLoadUserQuery();

  if (isLoading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
};

export const AuthenticatedUser = ({ children }) => {
  const location = useLocation();
  const from = location.state?.from || new URLSearchParams(location.search).get("redirectTo");
  const role = useSelector(state => state.auth.user?.role);
  const home = ["admin", "instructor"].includes(role) ? "/admin/dashboard" : "/";
  const target = typeof from === "string" && /^\/(?![/\\])/.test(from) ? from : home;
  const { isAuthenticated } = useSelector((store) => store.auth);
  const { isLoading } = useLoadUserQuery();

  if (isLoading) return null;

  if (isAuthenticated) {
    return <Navigate to={target} replace />;
  }

  return children;
};

export const AdminRoute = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((store) => store.auth);
  const { isLoading } = useLoadUserQuery();

  if (isLoading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (user?.role !== "instructor" && user?.role !== "admin") {
    return <Navigate to="/" />;
  }

  return children;
};
