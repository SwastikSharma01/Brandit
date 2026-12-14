import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import FormField from "../../components/FormField";
import { formatNumber, splitList } from "../../utils/roles";

const PLATFORMS = ["INSTAGRAM", "YOUTUBE", "FACEBOOK", "X", "LINKEDIN", "OTHER"];

const toForm = (name, p = {}) => ({
  name: name || "",
  displayName: p?.displayName || "",
  bio: p?.bio || "",
  city: p?.city || "",
  phone: p?.phone || "",
  avatarUrl: p?.avatarUrl || "",
  categories: (p?.categories || []).join(", "),
  languages: (p?.languages || []).join(", "),
  platforms: (p?.platforms || []).map((x) => ({ ...x, followers: String(x.followers ?? "") })),
});

export default function CreatorProfileForm({ user, profile, onSave, saving, fieldErrors = {} }) {
  const [form, setForm] = useState(() => toForm(user.name, profile));
  const [errors, setErrors] = useState({});
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const err = (k) => errors[k] || fieldErrors[k];

  const updatePlatform = (i, key, value) =>
    setForm((f) => ({ ...f, platforms: f.platforms.map((p, idx) => (idx === i ? { ...p, [key]: value } : p)) }));
  const addPlatform = () =>
    setForm((f) => ({ ...f, platforms: [...f.platforms, { platform: "INSTAGRAM", handle: "", url: "", followers: "" }] }));
  const removePlatform = (i) => setForm((f) => ({ ...f, platforms: f.platforms.filter((_, idx) => idx !== i) }));

  const total = form.platforms.reduce((s, p) => s + (Number(p.followers) || 0), 0);

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Enter your name";
    if (!form.displayName.trim()) errs.displayName = "Display name is required";
    if (!form.city.trim()) errs.city = "City is required";
    form.platforms.forEach((p, i) => {
      if (!p.handle.trim()) errs[`platforms[${i}].handle`] = "Handle is required";
      if (p.followers !== "" && Number(p.followers) < 0) errs[`platforms[${i}].followers`] = "Must be 0 or more";
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSave({
      name: form.name.trim(),
      profile: {
        displayName: form.displayName.trim(),
        bio: form.bio.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        avatarUrl: form.avatarUrl.trim(),
        categories: splitList(form.categories),
        languages: splitList(form.languages),
        platforms: form.platforms.map((p) => ({
          platform: p.platform,
          handle: p.handle.trim(),
          url: (p.url || "").trim(),
          followers: Number(p.followers) || 0,
        })),
      },
    });
  };

  return (
    <form className="m1-form" onSubmit={onSubmit} noValidate>
      <div className="m1-grid-2">
        <FormField label="Your name" name="name" value={form.name} onChange={onChange} error={err("name")} />
        <FormField label="Display name" name="displayName" value={form.displayName} onChange={onChange} error={err("displayName")} hint="What brands see on your card" />
        <FormField label="City" name="city" value={form.city} onChange={onChange} error={err("city")} />
        <FormField label="Phone" name="phone" type="tel" value={form.phone} onChange={onChange} error={err("phone")} hint="Only visible to you and admins" />
        <FormField label="Niches" name="categories" value={form.categories} onChange={onChange} hint="Comma separated, up to 10" error={err("categories")} />
        <FormField label="Languages" name="languages" value={form.languages} onChange={onChange} hint="e.g. Hindi, English, Punjabi" />
      </div>
      <FormField label="Bio" as="textarea" rows={4} name="bio" value={form.bio} onChange={onChange} maxLength={1000} />
      <FormField label="Profile photo URL" name="avatarUrl" type="url" value={form.avatarUrl} onChange={onChange} />

      <div className="m1-subsection">
        <div className="m1-subsection-head">
          <h3>Social platforms</h3>
          <span className="m1-muted">Total reach: <strong>{formatNumber(total)}</strong></span>
        </div>
        {form.platforms.length === 0 && <p className="m1-muted">Add at least one platform to request verification.</p>}
        {form.platforms.map((p, i) => (
          <div className="m1-platform-row" key={i}>
            <FormField label="Platform" as="select" value={p.platform} onChange={(e) => updatePlatform(i, "platform", e.target.value)}>
              {PLATFORMS.map((x) => <option key={x} value={x}>{x[0] + x.slice(1).toLowerCase()}</option>)}
            </FormField>
            <FormField label="Handle" value={p.handle} onChange={(e) => updatePlatform(i, "handle", e.target.value)} error={err(`platforms[${i}].handle`)} />
            <FormField label="Profile link" type="url" value={p.url} onChange={(e) => updatePlatform(i, "url", e.target.value)} />
            <FormField label="Followers" type="number" min="0" value={p.followers} onChange={(e) => updatePlatform(i, "followers", e.target.value)} error={err(`platforms[${i}].followers`)} />
            <button type="button" className="m1-icon-btn" onClick={() => removePlatform(i)} aria-label={`Remove ${p.platform} platform`}>
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        <button type="button" className="m1-btn m1-btn-ghost" onClick={addPlatform}>
          <Plus size={16} aria-hidden="true" /> Add platform
        </button>
      </div>

      <div className="m1-form-actions">
        <button type="submit" className="m1-btn m1-btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
