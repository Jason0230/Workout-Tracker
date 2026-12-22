import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    // Wait for tryRefresh() to finish so the login form doesn't flash
    if (loading) return null;

    // Already logged in -> send straight to the home/workout page
    if (user) return <Navigate to="/workout-log" replace />;

    return children;
}