import { createContext } from "react";

// Value: { user, profile, status, isAuthenticated, login, register,
//          logout, refresh, setSession, setProfile }
export const AuthContext = createContext(null);
