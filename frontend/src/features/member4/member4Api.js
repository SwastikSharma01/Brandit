
import { apiClient } from "../member1/api/client";

export const collaborationApi = {
  create: (applicationId) =>
    apiClient.post(`/collaborations/applications/${applicationId}/collaborate`),

  getBrand: () => apiClient.get("/collaborations/brand"),

  getCreator: () => apiClient.get("/collaborations/creator"),

  updateStatus: (id, status) =>
    apiClient.patch(`/collaborations/${id}/status`, { status }),
};

export const messageApi = {
  send: (collaborationId, content) =>
    apiClient.post(`/messages/${collaborationId}`, { content }),

  getAll: (collaborationId) =>
    apiClient.get(`/messages/${collaborationId}`),

  markAsRead: (collaborationId) =>
    apiClient.patch(`/messages/${collaborationId}/read`),
};

export const paymentApi = {
  create: (collaborationId, amount, paymentMethod) =>
    apiClient.post(`/payments/${collaborationId}`, {
      amount,
      paymentMethod,
    }),

  getBrand: () => apiClient.get("/payments/brand"),

  getCreator: () => apiClient.get("/payments/creator"),

  updateStatus: (id, status, transactionId) =>
    apiClient.patch(`/payments/${id}/status`, {
      status,
      transactionId,
    }),
};
