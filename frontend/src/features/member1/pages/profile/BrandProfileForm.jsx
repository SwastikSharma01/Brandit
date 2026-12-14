import { useState } from "react";
import FormField from "../../components/FormField";

const toForm = (name, p = {}) => ({
  name: name || "",
  businessName: p?.businessName || "",
  category: p?.category || "",
  city: p?.city || "",
  address: p?.address || "",
  phone: p?.phone || "",
  website: p?.website || "",
  description: p?.description || "",
  logoUrl: p?.logoUrl || "",
  instagram: p?.socialLinks?.instagram || "",
  facebook: p?.socialLinks?.facebook || "",
  linkedin: p?.socialLinks?.linkedin || "",
});

export default function BrandProfileForm({ user, profile, onSave, saving, fieldErrors = {} }) {
  const [form, setForm] = useState(() => toForm(user.name, profile));
  const [errors, setErrors] = useState({});
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const err = (k) => errors[k] || fieldErrors[k];

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Enter your name";
    if (!form.businessName.trim()) errs.businessName = "Business name is required";
    if (!form.city.trim()) errs.city = "City is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSave({
      name: form.name.trim(),
      profile: {
        businessName: form.businessName.trim(),
        category: form.category.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        website: form.website.trim(),
        description: form.description.trim(),
        logoUrl: form.logoUrl.trim(),
        socialLinks: {
          instagram: form.instagram.trim(),
          facebook: form.facebook.trim(),
          linkedin: form.linkedin.trim(),
        },
      },
    });
  };

  return (
    <form className="m1-form" onSubmit={onSubmit} noValidate>
      <div className="m1-grid-2">
        <FormField label="Your name" name="name" value={form.name} onChange={onChange} error={err("name")} />
        <FormField label="Business name" name="businessName" value={form.businessName} onChange={onChange} error={err("businessName")} />
        <FormField label="Category" name="category" value={form.category} onChange={onChange} />
        <FormField label="City" name="city" value={form.city} onChange={onChange} error={err("city")} />
        <FormField label="Phone" name="phone" type="tel" value={form.phone} onChange={onChange} error={err("phone")} />
        <FormField label="Website" name="website" type="url" value={form.website} onChange={onChange} placeholder="https://" />
      </div>
      <FormField label="Address" name="address" value={form.address} onChange={onChange} />
      <FormField label="About the business" as="textarea" rows={4} name="description" value={form.description} onChange={onChange} maxLength={1000} />
      <FormField label="Logo URL" name="logoUrl" type="url" value={form.logoUrl} onChange={onChange} hint="Image upload will come with cloud storage; paste a link for now" />
      <div className="m1-grid-3">
        <FormField label="Instagram" name="instagram" value={form.instagram} onChange={onChange} />
        <FormField label="Facebook" name="facebook" value={form.facebook} onChange={onChange} />
        <FormField label="LinkedIn" name="linkedin" value={form.linkedin} onChange={onChange} />
      </div>
      <div className="m1-form-actions">
        <button type="submit" className="m1-btn m1-btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
