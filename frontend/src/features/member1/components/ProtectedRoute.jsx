import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { homePathForRole } from "../utils/roles";
import FullPageLoader from "./FullPageLoader";

// Wrap routes that need a logged-in user. Optionally restrict roles.
//   <Route element={<ProtectedRoute roles={["BRAND"]} />}>
//     <Route path="/campaigns/new" element={<CreateCampaign />} />
//   </Route>
export default function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullPageLoader />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }

  return children ?? <Outlet />;
}
