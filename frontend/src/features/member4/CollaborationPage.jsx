
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../member1/context/useAuth";
import { collaborationApi } from "./member4Api";
import "./member4.css";

export default function CollaborationPage() {
  const { user } = useAuth();
  const isBrand = user?.role === "BRAND";

  const [collaborations, setCollaborations] = useState([]);
  const [applicationId, setApplicationId] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCollaborations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = isBrand
        ? await collaborationApi.getBrand()
        : await collaborationApi.getCreator();

      const data = response.data?.data;

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.collaborations)
          ? data.collaborations
          : [];

      setCollaborations(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load collaborations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isBrand]);

  useEffect(() => {
    loadCollaborations();
  }, [loadCollaborations]);

  const handleCreate = async (event) => {
    event.preventDefault();

    if (!applicationId.trim()) {
      setError("Please enter an application ID.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      await collaborationApi.create(applicationId.trim());

      setApplicationId("");
      setSuccess("Collaboration created successfully!");

      await loadCollaborations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create collaboration."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      setError("");
      setSuccess("");

      await collaborationApi.updateStatus(id, "COMPLETED");

      setSuccess("Collaboration marked as completed.");
      await loadCollaborations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update collaboration status."
      );
    }
  };

  return (
    <main className="m4-page">
      <header className="m4-heading">
        <div>
          <span className="m4-eyebrow">BRANDIT WORKSPACE</span>
          <h1>Collaborations</h1>
          <p>
            Manage your partnerships, projects and creator relationships.
          </p>
        </div>

        <button
          className="m4-btn-secondary"
          type="button"
          onClick={loadCollaborations}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      {isBrand && (
        <form className="m4-create-form" onSubmit={handleCreate}>
          <h2>Create a collaboration</h2>
          <p>
            Enter the ID of an accepted application to create a partnership.
          </p>

          <div className="m4-form-row">
            <input
              type="text"
              value={applicationId}
              onChange={(event) => setApplicationId(event.target.value)}
              placeholder="Enter application ID"
              required
            />

            <button
              className="m4-btn-primary"
              type="submit"
              disabled={creating}
            >
              {creating ? "Creating..." : "Create collaboration"}
            </button>
          </div>
        </form>
      )}

      {success && (
        <div className="m4-success" role="status">
          {success}
        </div>
      )}

      {error && (
        <div className="m4-error" role="alert">
          {error}
        </div>
      )}

      <section className="m4-section">
        <div className="m4-section-heading">
          <h2>Your partnerships</h2>
          <span>{collaborations.length} total</span>
        </div>

        {loading ? (
          <div className="m4-empty-card">
            <p>Loading your collaborations...</p>
          </div>
        ) : collaborations.length === 0 ? (
          <div className="m4-empty-card">
            <h3>No collaborations yet</h3>
            <p>
              Your partnerships will appear here once a collaboration is
              created.
            </p>
          </div>
        ) : (
          <div className="m4-collaboration-grid">
            {collaborations.map((item) => (
              <article
                className="m4-collaboration-card"
                key={item._id}
              >
                <div className="m4-card-top">
                  <span className="m4-card-label">PARTNERSHIP</span>

                  <span
                    className={`m4-status ${(item.status || "").toLowerCase()}`}
                  >
                    {item.status || "UNKNOWN"}
                  </span>
                </div>

                <h3>{item.title || "Untitled Collaboration"}</h3>

                <p>
                  {isBrand
                    ? `Creator: ${
                        item.creatorId?.name || "Creator"
                      }`
                    : `Brand: ${
                        item.brandId?.name || "Brand"
                      }`}
                </p>

                <div className="m4-card-details">
                  <span>Agreed amount</span>
                  <strong>
                    {item.currency || "INR"}{" "}
                    {item.agreedAmount ?? "Not specified"}
                  </strong>

                  <span>Start date</span>
                  <strong>
                    {item.startDate
                      ? new Date(item.startDate).toLocaleDateString()
                      : "Not specified"}
                  </strong>
                </div>

                {isBrand && item.status === "ACTIVE" && (
                  <button
                    className="m4-btn-secondary"
                    type="button"
                    onClick={() => handleComplete(item._id)}
                  >
                    Mark as completed
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
