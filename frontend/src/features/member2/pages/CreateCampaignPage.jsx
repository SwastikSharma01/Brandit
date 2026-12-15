import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { campaignApi } from "../api/member2Api";
import { getErrorMessage } from "../../member1/api/client";

const initialForm = {
  title: "",
  description: "",
  category: "",
  city: "",
  budget: "",
  collaborationType: "PAID",
  deliverables: "",
  minFollowers: "",
  maxFollowers: "",
  preferredLanguage: "English",
  applicationDeadline: "",
};

export default function CreateCampaignPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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

    if (new Date(form.applicationDeadline) < new Date(new Date().toDateString())) {
      setError("Application deadline cannot be in the past.");
      return;
    }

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

    delete payload.deliverablesText;

    try {
      setLoading(true);
      await campaignApi.create(payload);
      navigate("/brand/campaigns", {
        state: { message: "Campaign created successfully." },
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create campaign."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="m2-page">
      <div className="m2-heading">
        <div>
          <p className="m2-eyebrow">BRAND WORKSPACE</p>
          <h1>Create Campaign</h1>
          <p className="m2-muted">
            Tell creators about your brand collaboration opportunity.
          </p>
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
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Instagram Product Promotion"
              required
              maxLength={100}
            />
          </label>

          <label>
            Description *
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your brand, campaign and expectations..."
              rows={5}
              required
            />
          </label>

          <div className="m2-form-row">
            <label>
              Category *
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Technology, Fashion, Food..."
                required
              />
            </label>

            <label>
              Target City *
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Chandigarh"
                required
              />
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
                placeholder="5000"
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
              placeholder="Instagram Reel, Instagram Story"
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
              min={new Date().toISOString().split("T")[0]}
              required
            />
          </label>
        </div>

        <div className="m2-form-actions">
          <Link to="/brand/campaigns" className="m2-secondary-btn">
            Cancel
          </Link>

          <button
            type="submit"
            className="m2-primary-btn"
            disabled={loading}
          >
            {loading ? "Creating..." : "Publish Campaign"}
          </button>
        </div>
      </form>
    </section>
  );
}