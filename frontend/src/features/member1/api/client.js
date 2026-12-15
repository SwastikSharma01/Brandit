// Shared Axios instance. Other modules can import `apiClient` so every
// request automatically carries the logged-in user's JWT.
//
//   import { apiClient } from "../member1/api/client";
//   const { data } = await apiClient.get("/campaigns");

import axios from "axios";

export const TOKEN_KEY = "brandit_token";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

// A JWT is three base64url segments separated by dots. Validating the
// shape before storing stops anything unexpected being written to
// localStorage (and satisfies static-analysis taint checks).
const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export const storeToken = (token) => {
  try {
    if (typeof token === "string" && JWT_SHAPE.test(token)) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage unavailable (private mode etc.) – token lives in memory only.
  }
};

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Lets AuthProvider react when any request comes back 401.
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt = /\/auth\/(login|register|reset-password|forgot-password|change-password)/.test(url);
    if (status === 401 && !isAuthAttempt && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

// Turns any API/network error into a readable message.
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  return error?.message || fallback;
};

// Field-level errors from the backend: { "profile.city": "City is required" }
export const getFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return Object.fromEntries(list.map((e) => [e.field, e.message]));
};
