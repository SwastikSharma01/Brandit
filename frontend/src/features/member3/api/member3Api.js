// All Member 3 API calls. apiClient (Member 1) adds the login token automatically.
import { apiClient } from "../../member1/api/client";

export const fetchCreators = (params) => apiClient.get("/creators", { params }).then((r) => r.data);
export const fetchCreator = (id) => apiClient.get(`/creators/${id}`).then((r) => r.data);
export const fetchRecommended = () => apiClient.get("/creators/recommended").then((r) => r.data);
export const fetchCampaignMatches = (campaignId) =>
  apiClient.get(`/campaigns/${campaignId}/matches`).then((r) => r.data);

export const fetchShortlist = () => apiClient.get("/shortlists").then((r) => r.data);
export const addToShortlist = (creatorUserId) =>
  apiClient.post("/shortlists", { creatorUserId }).then((r) => r.data);
export const removeFromShortlist = (creatorUserId) =>
  apiClient.delete(`/shortlists/${creatorUserId}`).then((r) => r.data);

export const fetchReviews = (userId) => apiClient.get(`/reviews/${userId}`).then((r) => r.data);
export const submitReview = (creatorUserId, rating, comment) =>
  apiClient.post("/reviews", { creatorUserId, rating, comment }).then((r) => r.data);
