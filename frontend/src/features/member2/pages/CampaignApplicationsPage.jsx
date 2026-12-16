import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { applicationApi, campaignApi } from "../api/member2Api";
import { formatDate, formatNumber } from "../../member1/utils/roles";
import { getErrorMessage } from "../../member1/api/client";

export default function CampaignApplicationsPage() {
  const { id } = useParams();

  const [campaign, setCampaign] = useState(null);
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [campaignResponse, applicationResponse] = await Promise.all([
        campaignApi.getById(id),
        campaignApi.getApplications(id, status ? { status } : {}),
      ]);

      setCampaign(campaignResponse.data);
      setApplications(
        Array.isArray(applicationResponse.data)
          ? applicationResponse.data
          : []
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load applications."));
    } finally {
      setLoading(false);
    }
  }, [id, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const updateStatus = async (applicationId, nextStatus) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      await applicationApi.updateStatus(applicationId, nextStatus);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update application."));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <section className="m2-page">Loading applications...</section>;
  }

  return (
    <section className="m2-page">
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">BRAND WORKSPACE</p>
          <h1>Campaign Applications</h1>
          <p className="m2-muted">
            Review creators who applied to your campaign.
          </p>
        </div>

        <Link to="/brand/campaigns" className="m2-secondary-btn">
          Back to campaigns
        </Link>
      </div>

      {error && <div className="m2-error">{error}</div>}

      {campaign && (
        <div className="m2-application-campaign">
          <div>
            <span className="m2-eyebrow">CAMPAIGN</span>
            <h2>{campaign.title}</h2>
            <p className="m2-muted">
              {campaign.city} · {campaign.category} · ₹
              {formatNumber(campaign.budget)}
            </p>
          </div>

          <span className={`m2-status ${campaign.status?.toLowerCase()}`}>
            {campaign.status}
          </span>
        </div>
      )}

      <div className="m2-section-heading">
        <div>
          <h2>Applicants</h2>
          <p className="m2-muted">
            {applications.length} application(s) shown
          </p>
        </div>

        <select
          className="m2-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="m2-empty">
          <h3>No applications found</h3>
          <p>Applications will appear here when creators apply.</p>
        </div>
      ) : (
        <div className="m2-application-list">
          {applications.map((application) => {
            const creator = application.creatorId || {};
            const applicationId = application._id;
            const currentStatus = application.status;

            return (
              <article className="m2-application-card" key={applicationId}>
                <div className="m2-application-top">
                  <div>
                    <h3>
                      {creator.name ||
                        creator.fullName ||
                        creator.username ||
                        "Creator"}
                    </h3>
                    <p className="m2-muted">
                      Applied {formatDate(application.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`m2-status ${currentStatus?.toLowerCase()}`}
                  >
                    {currentStatus}
                  </span>
                </div>

                <div className="m2-application-details">
                  <div>
                    <span>Proposed Price</span>
                    <strong>₹{formatNumber(application.proposedPrice)}</strong>
                  </div>

                  <div>
                    <span>Creator ID</span>
                    <strong>
                      {typeof application.creatorId === "string"
                        ? application.creatorId
                        : creator._id || "Not provided"}
                    </strong>
                  </div>
                </div>

                <div className="m2-proposal">
                  <span>Creator's Proposal</span>
                  <p>{application.proposal}</p>
                </div>

                {["PENDING", "SHORTLISTED"].includes(currentStatus) && (
                  <div className="m2-card-actions">
                    {currentStatus === "PENDING" && (
                      <button
                        className="m2-secondary-btn"
                        disabled={updatingId === applicationId}
                        onClick={() =>
                          updateStatus(applicationId, "SHORTLISTED")
                        }
                      >
                        Shortlist
                      </button>
                    )}

                    <button
                      className="m2-primary-btn"
                      disabled={updatingId === applicationId}
                      onClick={() =>
                        updateStatus(applicationId, "ACCEPTED")
                      }
                    >
                      Accept
                    </button>

                    <button
                      className="m2-danger-btn"
                      disabled={updatingId === applicationId}
                      onClick={() =>
                        updateStatus(applicationId, "REJECTED")
                      }
                    >
                      Reject
                    </button>
                  </div>
                )}

                {updatingId === applicationId && (
                  <p className="m2-muted">Updating application...</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}