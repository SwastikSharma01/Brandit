import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { applicationApi } from "../api/member2Api";
import { formatDate, formatNumber } from "../../member1/utils/roles";
import { getErrorMessage } from "../../member1/api/client";

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Always fetch all applications so statistics remain accurate.
      const response = await applicationApi.getMyApplications({});
      setApplications(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load your applications."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadApplications();
  }, [loadApplications]);

  // Apply filters locally without changing overall statistics.
  const visibleApplications = useMemo(() => {
    if (!filter) return applications;
    return applications.filter((application) => application.status === filter);
  }, [applications, filter]);

  const statusCounts = {
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    SHORTLISTED: applications.filter((a) => a.status === "SHORTLISTED").length,
    ACCEPTED: applications.filter((a) => a.status === "ACCEPTED").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  const handleWithdraw = async (id) => {
    if (!window.confirm("Are you sure you want to withdraw this application?")) {
      return;
    }

    try {
      setWithdrawingId(id);
      setError("");

      await applicationApi.withdraw(id);
      await loadApplications();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to withdraw application."));
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <section className="m2-page m2-applications-page">

      {/* HEADER */}
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">CREATOR WORKSPACE</p>
          <h1>My Applications</h1>
          <p className="m2-muted">
            Track your collaboration opportunities and application progress.
          </p>
        </div>

        <Link to="/creator/campaigns" className="m2-primary-btn">
          Discover Campaigns →
        </Link>
      </div>

      {error && <div className="m2-error">{error}</div>}

      {/* STATISTICS */}
      <div className="m2-stats-grid">
        <div className="m2-stat-card">
          <span>Total Applications</span>
          <strong>{applications.length}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Pending</span>
          <strong>{statusCounts.PENDING}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Shortlisted</span>
          <strong>{statusCounts.SHORTLISTED}</strong>
        </div>

        <div className="m2-stat-card">
          <span>Accepted</span>
          <strong>{statusCounts.ACCEPTED}</strong>
        </div>
      </div>

      {/* APPLICATION HISTORY HEADER */}
      <div className="m2-section-heading">
        <div>
          <h2>Application History</h2>
          <p className="m2-muted">
            Review and manage your submitted proposals.
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter applications by status"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {/* APPLICATION CONTENT */}
      {loading ? (
        <div className="m2-empty">
          <p>Loading your applications...</p>
        </div>
      ) : visibleApplications.length === 0 ? (
        <div className="m2-empty">
          <h3>
            {filter ? "No applications with this status" : "No applications yet"}
          </h3>

          <p>
            {filter
              ? "Try selecting another status."
              : "Discover campaigns and submit your first proposal."}
          </p>

          {!filter && (
            <Link to="/creator/campaigns" className="m2-primary-btn">
              Explore Campaigns →
            </Link>
          )}
        </div>
      ) : (
        <div className="m2-application-list">
          {visibleApplications.map((application) => {
            const campaign =
              application.campaignId &&
              typeof application.campaignId === "object"
                ? application.campaignId
                : {};

            const id = application._id;

            const canWithdraw = ["PENDING", "SHORTLISTED"].includes(
              application.status
            );

            return (
              <article className="m2-application-card" key={id}>

                <div className="m2-application-top">
                  <div>
                    <p className="m2-eyebrow">CAMPAIGN</p>

                    <h3>
                      {campaign.title || "Campaign details unavailable"}
                    </h3>

                    <p className="m2-muted">
                      {campaign.city || "Location unavailable"}
                      {campaign.category ? ` · ${campaign.category}` : ""}
                    </p>
                  </div>

                  <span
                    className={`m2-status ${application.status?.toLowerCase()}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="m2-application-details">
                  <div>
                    <span>Your Proposed Price</span>
                    <strong>₹{formatNumber(application.proposedPrice)}</strong>
                  </div>

                  <div>
                    <span>Campaign Budget</span>
                    <strong>
                      {campaign.budget != null
                        ? `₹${formatNumber(campaign.budget)}`
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Applied On</span>
                    <strong>{formatDate(application.createdAt)}</strong>
                  </div>
                </div>

                <div className="m2-proposal">
                  <span>Your Proposal</span>
                  <p>{application.proposal}</p>
                </div>

                {canWithdraw && (
                  <div className="m2-card-actions">
                    <button
                      className="m2-danger-btn"
                      disabled={withdrawingId === id}
                      onClick={() => handleWithdraw(id)}
                    >
                      {withdrawingId === id
                        ? "Withdrawing..."
                        : "Withdraw Application"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}