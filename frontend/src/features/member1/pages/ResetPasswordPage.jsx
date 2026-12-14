import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { authApi } from "../api/member1Api";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/useAuth";
import { homePathForRole, passwordProblem } from "../utils/roles";

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const errs = {};
    const pw = passwordProblem(password);
    if (pw) errs.password = pw;
    if (confirm !== password) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const { data } = await authApi.resetPassword(token, password);
      setSession(data);
      navigate(homePathForRole(data.user.role), { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      footer={<><Link to="/forgot-password">Request a new link</Link> · <Link to="/login">Log in</Link></>}
    >
      <form className="m1-form" onSubmit={onSubmit} noValidate>
        <Alert>{formError}</Alert>
        <FormField label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} hint="8+ characters with a letter and a number" />
        <FormField label="Confirm new password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
        <button type="submit" className="m1-btn m1-btn-primary m1-btn-block" disabled={submitting}>
          {submitting ? "Saving…" : "Reset password"}
        </button>
      </form>
    </AuthLayout>
  );
}
