import { Outlet, useNavigate, useLocation } from "react-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { useEffect } from "react";

function AuthGuard() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const isAuthRoute = location.pathname === "/login" || location.pathname === "/register";
    if (!isAuthenticated && !isAuthRoute) {
      navigate("/login", { replace: true });
    }
    if (isAuthenticated && isAuthRoute) {
      navigate("/app/dashboard", { replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  return <Outlet />;
}

export default function Root() {
  return (
    <AuthProvider>
      <AuthGuard />
    </AuthProvider>
  );
}
