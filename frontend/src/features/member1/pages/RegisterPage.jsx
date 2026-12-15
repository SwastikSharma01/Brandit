import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Store, Sparkles } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { useAuth } from "../context/useAuth";
import { getErrorMessage, getFieldErrors } from "../api/client";
import { homePathForRole, passwordProblem, splitList } from "../utils/roles";

const BUSINESS_CATEGORIES = ["Food & Beverage", "Fashion", "Beauty & Wellness", "Fitness", "Retail", "Education", "Services", "Other"];

const emptyForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  // brand
  businessName: "",
  category: "",
  // shared
  city: "",
  phone: "",
  // creator
  categories: "",
  instagramHandle: "",
  instagramFollowers: "",
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [role, setRole] = useState(params.get("role")?.toUpperCase() === "CREATOR" ? "CREATOR" : "BRAND");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const validate = () => {
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name";
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.email.trim())) errs.email = "Enter a valid email";
    const pw = passwordProblem(form.password);
    if (pw) errs.password = pw;
    if (form.confirmPassword !== form.password) errs.confirmPassword = "Passwords do not match";
    if (!form.city.trim()) errs.city = "City is required";
    if (role === "BRAND" && !form.businessName.trim()) errs.businessName = "Business name is required";
    if (form.instagramFollowers && Number(form.instagramFollowers) < 0) errs.instagramFollowers = "Must be 0 or more";
    return errs;
  };

  const buildPayload = () => {
    const base = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      role,
    };
    if (role === "BRAND") {
      return {
        ...base,
        profile: {
          businessName: form.businessName.trim(),
          category: form.category,
          city: form.city.trim(),
          phone: form.phone.trim(),
        },
      };
    }
    const platforms = form.instagramHandle.trim()
      ? [{ platform: "INSTAGRAM", handle: form.instagramHandle.trim(), followers: Number(form.instagramFollowers) || 0 }]
      : [];
    return {
      ...base,
      profile: {
        city: form.city.trim(),
        phone: form.phone.trim(),
        categories: splitList(form.categories),
        platforms,
      },
    };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const { user } = await register(buildPayload());
      navigate(homePathForRole(user.role), { replace: true, state: { welcome: true } });
    } catch (err) {
      // Map backend "profile.city" → local "city"
      const fieldErrs = Object.fromEntries(
        Object.entries(getFieldErrors(err)).map(([k, v]) => [k.replace(/^profile\./, ""), v])
      );
      setErrors(fieldErrs);
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      wide
      title="Create your BrandIt account"
      subtitle="Connect local businesses with the creators their customers already follow."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <div className="m1-role-picker" role="radiogroup" aria-label="Account type">
        <button
          type="button"
          role="radio"
          aria-checked={role === "BRAND"}
          className={`m1-role-option ${role === "BRAND" ? "is-selected" : ""}`}
          onClick={() => setRole("BRAND")}
        >
          <Store size={22} aria-hidden="true" />
          <strong>I'm a business</strong>
          <span>Find creators and run campaigns</span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={role === "CREATOR"}
          className={`m1-role-option ${role === "CREATOR" ? "is-selected" : ""}`}
          onClick={() => setRole("CREATOR")}
        >
          <Sparkles size={22} aria-hidden="true" />
          <strong>I'm a creator</strong>
          <span>Get discovered by local brands</span>
        </button>
      </div>

      <form className="m1-form" onSubmit={onSubmit} noValidate>
        <Alert>{formError}</Alert>

        <div className="m1-grid-2">
          <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} />
          <FormField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
          <FormField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} error={errors.password} hint="8+ characters with a letter and a number" />
          <FormField label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={onChange} error={errors.confirmPassword} />
        </div>

        <h2 className="m1-section-title">{role === "BRAND" ? "About your business" : "About you as a creator"}</h2>

        {role === "BRAND" ? (
          <div className="m1-grid-2">
            <FormField label="Business name" name="businessName" value={form.businessName} onChange={onChange} error={errors.businessName} />
            <FormField label="Category" as="select" name="category" value={form.category} onChange={onChange}>
              <option value="">Select a category</option>
              {BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </FormField>
            <FormField label="City" name="city" autoComplete="address-level2" value={form.city} onChange={onChange} error={errors.city} />
            <FormField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={onChange} error={errors.phone} />
          </div>
        ) : (
          <div className="m1-grid-2">
            <FormField label="City" name="city" autoComplete="address-level2" value={form.city} onChange={onChange} error={errors.city} />
            <FormField label="Niches (optional)" name="categories" value={form.categories} onChange={onChange} hint="Comma separated, e.g. Food, Travel" />
            <FormField label="Instagram handle (optional)" name="instagramHandle" value={form.instagramHandle} onChange={onChange} placeholder="@yourhandle" />
            <FormField label="Instagram followers" name="instagramFollowers" type="number" min="0" value={form.instagramFollowers} onChange={onChange} error={errors.instagramFollowers} />
          </div>
        )}

        <button type="submit" className="m1-btn m1-btn-primary m1-btn-block" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
