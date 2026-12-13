// Member 1 routes. Spread inside <Routes> in App.jsx:
//   <Routes>{member1Routes()} ...other members' routes... </Routes>
import { Route } from "react-router-dom";
import GuestRoute from "./components/GuestRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ProfilePage from "./pages/ProfilePage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import CreatorVerification from "./pages/admin/CreatorVerification";

export function member1Routes() {
  return [
    <Route key="m1-guest" element={<GuestRoute />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    </Route>,

    // Reset works whether or not someone is logged in.
    <Route key="m1-reset" path="/reset-password/:token" element={<ResetPasswordPage />} />,

    <Route key="m1-auth" element={<ProtectedRoute />}>
      <Route path="/profile" element={<ProfilePage />} />
    </Route>,

    <Route key="m1-admin" element={<ProtectedRoute roles={["ADMIN"]} />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="creators" element={<CreatorVerification />} />
      </Route>
    </Route>,
  ];
}
