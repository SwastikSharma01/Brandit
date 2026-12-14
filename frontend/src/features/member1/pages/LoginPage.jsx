import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { useAuth } from "../context/useAuth";
import { getErrorMessage } from "../api/client";
import { homePathForRole } from "../utils/roles";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const { user } = await login(form.email.trim(), form.password);
      const from = location.state?.from;
      navigate(from && from !== "/login" ? from : homePathForRole(user.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your campaigns and collaborations."
      footer={<>New to BrandIt? <Link to="/register">Create an account</Link></>}
    >
      <form className="m1-form" onSubmit={onSubmit} noValidate>
        <Alert>{error}</Alert>
        <FormField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <FormField label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} required />
        <div className="m1-form-row-end">
          <Link to="/forgot-password" className="m1-link-small">Forgot password?</Link>
        </div>
        <button type="submit" className="m1-btn m1-btn-primary m1-btn-block" disabled={submitting}>
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
