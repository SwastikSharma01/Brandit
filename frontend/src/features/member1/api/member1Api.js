import { apiClient } from "./client";

// Every backend response is { success, message, data, pagination? }.
const unwrap = (res) => res.data;

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload).then(unwrap),
  login: (email, password) => apiClient.post("/auth/login", { email, password }).then(unwrap),
  logout: () => apiClient.post("/auth/logout").then(unwrap),
  me: () => apiClient.get("/auth/me").then(unwrap),
  forgotPassword: (email) => apiClient.post("/auth/forgot-password", { email }).then(unwrap),
  resetPassword: (token, password) =>
    apiClient.post(`/auth/reset-password/${encodeURIComponent(token)}`, { password }).then(unwrap),
  changePassword: (currentPassword, newPassword) =>
    apiClient.patch("/auth/change-password", { currentPassword, newPassword }).then(unwrap),
};

export const userApi = {
  updateProfile: (payload) => apiClient.patch("/users/profile", payload).then(unwrap),
  getUser: (id) => apiClient.get(`/users/${id}`).then(unwrap),
  requestVerification: () => apiClient.post("/users/profile/verification-request").then(unwrap),
};

export const adminApi = {
  stats: () => apiClient.get("/admin/stats").then(unwrap),
  listUsers: (params) => apiClient.get("/admin/users", { params }).then(unwrap),
  setUserStatus: (id, status, reason) =>
    apiClient.patch(`/admin/users/${id}/status`, { status, reason }).then(unwrap),
  listCreators: (params) => apiClient.get("/admin/creators", { params }).then(unwrap),
  verifyCreator: (id, status, note) =>
    apiClient.patch(`/admin/creators/${id}/verify`, { status, note }).then(unwrap),
};
