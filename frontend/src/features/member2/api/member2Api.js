import { apiClient } from "../../member1/api/client";

const unwrap = (res) => res.data;

export const campaignApi = {
  create: (payload) =>
    apiClient.post("/campaigns", payload).then(unwrap),

  getAll: (params = {}) =>
    apiClient.get("/campaigns", { params }).then(unwrap),

  getById: (id) =>
    apiClient.get(`/campaigns/${id}`).then(unwrap),

  update: (id, payload) =>
    apiClient.patch(`/campaigns/${id}`, payload).then(unwrap),

  remove: (id) =>
    apiClient.delete(`/campaigns/${id}`).then(unwrap),

  updateStatus: (id, status) =>
    apiClient.patch(`/campaigns/${id}/status`, { status }).then(unwrap),

  getApplications: (id, params = {}) =>
    apiClient.get(`/campaigns/${id}/applications`, { params }).then(unwrap),
};

export const applicationApi = {
  apply: (campaignId, payload) =>
    apiClient.post(`/campaigns/${campaignId}/apply`, payload).then(unwrap),

  getMyApplications: (params = {}) =>
    apiClient.get("/applications/my", { params }).then(unwrap),

  updateStatus: (id, status) =>
    apiClient.patch(`/applications/${id}/status`, { status }).then(unwrap),

  withdraw: (id) =>
    apiClient.patch(`/applications/${id}/withdraw`).then(unwrap),
};