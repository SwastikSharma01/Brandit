import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import { authApi } from "../api/member1Api";
import { getStoredToken, setUnauthorizedHandler, storeToken } from "../api/client";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  // "loading" until the stored token has been checked once.
  const [status, setStatus] = useState(() => (getStoredToken() ? "loading" : "ready"));

  const clearSession = useCallback(() => {
    storeToken(null);
    setUser(null);
    setProfile(null);
  }, []);

  const setSession = useCallback(({ token, user: nextUser, profile: nextProfile }) => {
    if (token) storeToken(token);
    if (nextUser !== undefined) setUser(nextUser);
    if (nextProfile !== undefined) setProfile(nextProfile);
  }, []);

  const refresh = useCallback(async () => {
    if (!getStoredToken()) {
      clearSession();
      setStatus("ready");
      return null;
    }
    try {
      const { data } = await authApi.me();
      setUser(data.user);
      setProfile(data.profile);
      return data;
    } catch {
      clearSession();
      return null;
    } finally {
      setStatus("ready");
    }
  }, [clearSession]);

  // On first load, turn a stored token back into a session.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    let active = true;

    if (getStoredToken()) {
      authApi
        .me()
        .then(({ data }) => {
          if (!active) return;
          setUser(data.user);
          setProfile(data.profile);
        })
        .catch(() => active && clearSession())
        .finally(() => active && setStatus("ready"));
    }

    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login(email, password);
    setSession(data);
    return data;
  }, [setSession]);

  const register = useCallback(async (payload) => {
    const { data } = await authApi.register(payload);
    setSession(data);
    return data;
  }, [setSession]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Token may already be invalid; log out locally regardless.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      profile,
      status,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refresh,
      setSession,
      setProfile,
    }),
    [user, profile, status, login, register, logout, refresh, setSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
