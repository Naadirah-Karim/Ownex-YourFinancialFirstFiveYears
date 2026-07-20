import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RequireAuth({ children }) {
  const { authStatus } = useAuth()
  const location = useLocation()

  if (authStatus === "unknown") {
    return <div className="loading-session">Loading...</div>
  }

  if (authStatus === "guest") {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default RequireAuth;