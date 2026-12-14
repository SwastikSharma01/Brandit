import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { homePathForRole } from "../utils/roles";
import FullPageLoader from "./FullPageLoader";

// For login/register pages: logged-in users are sent to their home page.
export default function GuestRoute() {
  const { user, status } = useAuth();
  if (status === "loading") return <FullPageLoader />;
  if (user) return <Navigate to={homePathForRole(user.role)} replace />;
  return <Outlet />;
}
