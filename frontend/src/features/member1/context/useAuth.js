import { useContext } from "react";
import { AuthContext } from "./authContext";

// Use anywhere inside <AuthProvider>:
//   const { user, isAuthenticated, logout } = useAuth();
//   user.role is "BRAND" | "CREATOR" | "ADMIN"
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
