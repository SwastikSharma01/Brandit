import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { campaignApi } from "../api/member2Api";
import { formatDate, formatNumber } from "../../member1/utils/roles";
import { getErrorMessage } from "../../member1/api/client";

export default function BrandCampaignDashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await campaignApi.getAll({ limit: 50 });
      setCampaigns(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load campaigns."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCampaigns();
  }, [loadCampaigns]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this campaign?"
    );

    if (!confirmed) return;

    try {
      await campaignApi.remove(id);
      await loadCampaigns();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete campaign."));
    }
  };

  const active = campaigns.filter((c) => c.status === "ACTIVE").length;
  const paused = campaigns.filter((c) => c.status === "PAUSED").length;
  const closed = campaigns.filter((c) => c.status === "CLOSED").length;

  if (loading) {
    return <div className="m2-page">Loading campaigns...</div>;
  }

  return (
    <section className="m2-page">
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">BRAND WORKSPACE</p>
          <h1>Campaign Management</h1>
          <p className="m2-muted">
            Create campaigns, manage applications and track your collaborations.
          </p>
        </div>

        <Link to="/brand/campaigns/new" className="m2-primary-btn">
          + Create Campaign
        </Link>
      </div>

      {error && <div className="m2-error">{error}</div>}

      <div className="m2-stats">
        <div className="m2-stat-card">
          <span>Total Campaigns</span>
          <strong>{campaigns.length}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Active</span>
          <strong>{active}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Paused</span>
          <strong>{paused}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Closed</span>
          <strong>{closed}</strong>
        </div>
      </div>

      <div className="m2-section-heading">
        <div>
          <h2>Your Campaigns</h2>
          <p className="m2-muted">Manage all your marketing campaigns.</p>
        </div>

        <button className="m2-secondary-btn" onClick={loadCampaigns}>
          Refresh
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="m2-empty">
          <h3>No campaigns yet</h3>
          <p>
            Start collaborating with creators by creating your first campaign.
          </p>
          <Link to="/brand/campaigns/new" className="m2-primary-btn">
            Create your first campaign
          </Link>
        </div>
      ) : (
        <div className="m2-campaign-grid">
          {campaigns.map((campaign) => (
            <article className="m2-campaign-card" key={campaign._id}>
              <div className="m2-card-top">
                <span className={`m2-status ${campaign.status?.toLowerCase()}`}>
                  {campaign.status}
                </span>
                <span className="m2-category">{campaign.category}</span>
              </div>

              <h3>{campaign.title}</h3>

              <p className="m2-description">
                {campaign.description?.length > 130
                  ? `${campaign.description.slice(0, 130)}...`
                  : campaign.description}
              </p>

              <div className="m2-card-details">
                <div>
                  <span>Budget</span>
                  <strong>
                    ₹{formatNumber(campaign.budget)}
                  </strong>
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
              </div>

              <div className="m2-card-actions">
                <Link
                  to={`/brand/campaigns/${campaign._id}/applications`}
                  className="m2-primary-btn"
                >
                  Applications
                </Link>

                <Link
                  to={`/brand/campaigns/${campaign._id}/edit`}
                  className="m2-secondary-btn"
                >
                  Edit
                </Link>

                <button
                  className="m2-danger-btn"
                  onClick={() => handleDelete(campaign._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}