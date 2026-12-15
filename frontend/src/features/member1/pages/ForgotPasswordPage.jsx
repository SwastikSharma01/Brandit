import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { authApi } from "../api/member1Api";
import { getErrorMessage } from "../api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSent(true);
      setDevToken(res.data?.devResetToken || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send you a reset link."
      footer={<Link to="/login">Back to log in</Link>}
    >
      {sent ? (
        <div className="m1-form">
          <Alert type="success">
            If an account exists for <strong>{email.trim()}</strong>, a reset link is on its way. The link expires in 15 minutes.
          </Alert>
          {devToken && (
            <Alert type="info">
              Development mode: email is not set up yet.{" "}
              <Link to={`/reset-password/${devToken}`}>Open the reset page</Link>
            </Alert>
          )}
        </div>
      ) : (
        <form className="m1-form" onSubmit={onSubmit} noValidate>
          <Alert>{error}</Alert>
          <FormField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="m1-btn m1-btn-primary m1-btn-block" disabled={submitting}>
            {submitting ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
