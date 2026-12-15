import { useCallback, useEffect, useState } from "react";
import { campaignApi, applicationApi } from "../api/member2Api";
import { formatDate, formatNumber } from "../../member1/utils/roles";
import { getErrorMessage } from "../../member1/api/client";

export default function CampaignDiscoveryPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [filters, setFilters] = useState({
    city: "",
    category: "",
    collaborationType: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [proposal, setProposal] = useState("");
  const [proposedPrice, setProposedPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  const loadCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value.trim() !== "")
      );

      const response = await campaignApi.getAll({
        ...params,
        status: "ACTIVE",
        limit: 50,
      });

      setCampaigns(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load campaigns."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCampaigns();
  }, [loadCampaigns]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (proposal.trim().length < 20) {
      setError("Your proposal must contain at least 20 characters.");
      return;
    }

    if (proposal.trim().length > 1500) {
      setError("Your proposal cannot exceed 1500 characters.");
      return;
    }

    if (proposedPrice === "" || Number(proposedPrice) < 0) {
      setError("Enter a valid proposed price.");
      return;
    }

    try {
      setSubmitting(true);

      await applicationApi.apply(selectedCampaign._id, {
        proposal: proposal.trim(),
        proposedPrice: Number(proposedPrice),
      });

      setSuccess("Your application has been submitted successfully.");
      setSelectedCampaign(null);
      setProposal("");
      setProposedPrice("");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to submit application."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="m2-page">
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">CREATOR WORKSPACE</p>
          <h1>Discover Campaigns</h1>
          <p className="m2-muted">
            Find local brands and collaboration opportunities.
          </p>
        </div>
      </div>

      {error && <div className="m2-error">{error}</div>}
      {success && <div className="m2-success">{success}</div>}

      <div className="m2-filter-panel">
        <label>
          City
          <input
            name="city"
            value={filters.city}
            onChange={handleFilterChange}
            placeholder="Search city"
          />
        </label>

        <label>
          Category
          <input
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            placeholder="Search category"
          />
        </label>

        <label>
          Collaboration
          <select
            name="collaborationType"
            value={filters.collaborationType}
            onChange={handleFilterChange}
          >
            <option value="">All types</option>
            <option value="PAID">Paid</option>
            <option value="BARTER">Barter</option>
          </select>
        </label>
      </div>

      {loading ? (
        <div className="m2-empty">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="m2-empty">
          <h3>No campaigns found</h3>
          <p>Try changing your filters or check again later.</p>
        </div>
      ) : (
        <div className="m2-campaign-grid">
          {campaigns.map((campaign) => (
            <article className="m2-campaign-card" key={campaign._id}>
              <div className="m2-card-top">
                <span className="m2-status active">ACTIVE</span>
                <span className="m2-category">{campaign.category}</span>
              </div>

              <h3>{campaign.title}</h3>

              <p className="m2-description">{campaign.description}</p>

              <div className="m2-card-details">
                <div>
                  <span>Budget</span>
                  <strong>₹{formatNumber(campaign.budget)}</strong>
                </div>

                <div>
                  <span>Location</span>
                  <strong>{campaign.city || "Not specified"}</strong>
                </div>

                <div>
                  <span>Collaboration</span>
                  <strong>{campaign.collaborationType}</strong>
                </div>

                <div>
                  <span>Deadline</span>
                  <strong>{formatDate(campaign.applicationDeadline)}</strong>
                </div>

                <div>
                  <span>Followers</span>
                  <strong>
                    {formatNumber(campaign.minFollowers)} –{" "}
                    {formatNumber(campaign.maxFollowers)}
                  </strong>
                </div>

                <div>
                  <span>Language</span>
                  <strong>{campaign.preferredLanguage}</strong>
                </div>
              </div>

              <div className="m2-deliverables">
                <span>Deliverables</span>
                <div>
                  {(campaign.deliverables || []).map((item, index) => (
                    <span className="m2-chip" key={index}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <button
                className="m2-primary-btn"
                onClick={() => {
                  setSelectedCampaign(campaign);
                  setError("");
                  setSuccess("");
                }}
              >
                Apply Now
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedCampaign && (
        <div
          className="m2-modal-backdrop"
          onClick={() => setSelectedCampaign(null)}
        >
          <div
            className="m2-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m2-modal-heading">
              <div>
                <p className="m2-eyebrow">APPLICATION</p>
                <h2>{selectedCampaign.title}</h2>
              </div>

              <button
                className="m2-close-btn"
                type="button"
                onClick={() => setSelectedCampaign(null)}
                aria-label="Close application form"
              >
                ×
              </button>
            </div>

            <form className="m2-form" onSubmit={handleApply}>
              <label>
                Your Proposal *
                <textarea
                  value={proposal}
                  onChange={(e) => setProposal(e.target.value)}
                  placeholder="Explain why you're a good fit for this campaign..."
                  rows={5}
                  minLength={20}
                  maxLength={1500}
                  required
                />
                <small>{proposal.length}/1500 characters (minimum 20)</small>
              </label>

              <label>
                Your Proposed Price (₹) *
                <input
                  type="number"
                  min="0"
                  value={proposedPrice}
                  onChange={(e) => setProposedPrice(e.target.value)}
                  placeholder="3000"
                  required
                />
              </label>

              <div className="m2-form-actions">
                <button
                  type="button"
                  className="m2-secondary-btn"
                  onClick={() => setSelectedCampaign(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="m2-primary-btn"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}