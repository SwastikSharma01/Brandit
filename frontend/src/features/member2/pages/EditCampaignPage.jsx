import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { campaignApi } from "../api/member2Api";
import { getErrorMessage } from "../../member1/api/client";

export default function EditCampaignPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCampaign = useCallback(async () => {
    try {
      setLoading(true);
      const response = await campaignApi.getById(id);
      const campaign = response.data;

      setForm({
        title: campaign.title || "",
        description: campaign.description || "",
        category: campaign.category || "",
        city: campaign.city || "",
        budget: campaign.budget ?? "",
        collaborationType: campaign.collaborationType || "PAID",
        deliverables: Array.isArray(campaign.deliverables)
          ? campaign.deliverables.join(", ")
          : "",
        minFollowers: campaign.minFollowers ?? "",
        maxFollowers: campaign.maxFollowers ?? "",
        preferredLanguage: campaign.preferredLanguage || "English",
        applicationDeadline: campaign.applicationDeadline
          ? new Date(campaign.applicationDeadline).toISOString().split("T")[0]
          : "",
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load campaign."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCampaign();
  }, [loadCampaign]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Number(form.budget) < 0) {
      setError("Budget cannot be negative.");
      return;
    }

    if (Number(form.minFollowers) > Number(form.maxFollowers)) {
      setError("Maximum followers must be greater than minimum followers.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        budget: Number(form.budget),
        minFollowers: Number(form.minFollowers),
        maxFollowers: Number(form.maxFollowers),
        deliverables: form.deliverables
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      await campaignApi.update(id, payload);

      navigate("/brand/campaigns", {
        state: { message: "Campaign updated successfully." },
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update campaign."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="m2-page">Loading campaign...</div>;

  if (!form) {
    return (
      <section className="m2-page">
        <div className="m2-error">{error || "Campaign not found."}</div>
        <Link to="/brand/campaigns" className="m2-secondary-btn">
          Back to campaigns
        </Link>
      </section>
    );
  }

  return (
    <section className="m2-page">
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">BRAND WORKSPACE</p>
          <h1>Edit Campaign</h1>
          <p className="m2-muted">Update your campaign details.</p>
        </div>

        <Link to="/brand/campaigns" className="m2-secondary-btn">
          Back to campaigns
        </Link>
      </div>

      <form className="m2-form" onSubmit={handleSubmit}>
        {error && <div className="m2-error">{error}</div>}

        <div className="m2-form-section">
          <h2>Campaign Information</h2>

          <label>
            Campaign Title *
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label>
            Description *
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              required
            />
          </label>

          <div className="m2-form-row">
            <label>
              Category *
              <input name="category" value={form.category} onChange={handleChange} required />
            </label>

            <label>
              Target City *
              <input name="city" value={form.city} onChange={handleChange} required />
            </label>
          </div>
        </div>

        <div className="m2-form-section">
          <h2>Collaboration Details</h2>

          <div className="m2-form-row">
            <label>
              Collaboration Type *
              <select
                name="collaborationType"
                value={form.collaborationType}
                onChange={handleChange}
              >
                <option value="PAID">Paid</option>
                <option value="BARTER">Barter</option>
              </select>
            </label>

            <label>
              Budget (₹) *
              <input
                type="number"
                name="budget"
                min="0"
                value={form.budget}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label>
            Deliverables *
            <input
              name="deliverables"
              value={form.deliverables}
              onChange={handleChange}
              required
            />
            <small>Separate multiple deliverables with commas.</small>
          </label>

          <div className="m2-form-row">
            <label>
              Minimum Followers *
              <input
                type="number"
                name="minFollowers"
                min="0"
                value={form.minFollowers}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Maximum Followers *
              <input
                type="number"
                name="maxFollowers"
                min="0"
                value={form.maxFollowers}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label>
            Preferred Language *
            <input
              name="preferredLanguage"
              value={form.preferredLanguage}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <div className="m2-form-section">
          <h2>Application Deadline</h2>

          <label>
            Last Date to Apply *
            <input
              type="date"
              name="applicationDeadline"
              value={form.applicationDeadline}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <div className="m2-form-actions">
          <Link to="/brand/campaigns" className="m2-secondary-btn">
            Cancel
          </Link>

          <button type="submit" className="m2-primary-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </section>
  );
}