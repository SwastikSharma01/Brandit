import { useState } from "react";
import FormField from "../../components/FormField";
import Alert from "../../components/Alert";
import { authApi } from "../../api/member1Api";
import { getErrorMessage, storeToken } from "../../api/client";
import { passwordProblem } from "../../utils/roles";

const empty = { currentPassword: "", newPassword: "", confirm: "" };

export default function ChangePasswordForm() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = "Enter your current password";
    const pw = passwordProblem(form.newPassword);
    if (pw) errs.newPassword = pw;
    if (form.confirm !== form.newPassword) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const { data } = await authApi.changePassword(form.currentPassword, form.newPassword);
      storeToken(data.token); // old token is now invalid
      setForm(empty);
      setMessage({ type: "success", text: "Password changed. Other devices will need to log in again." });
    } catch (err) {
      setMessage({ type: "error", text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="m1-form" onSubmit={onSubmit} noValidate>
      <Alert type={message.type}>{message.text}</Alert>
      <div className="m1-grid-3">
        <FormField label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={form.currentPassword} onChange={onChange} error={errors.currentPassword} />
        <FormField label="New password" name="newPassword" type="password" autoComplete="new-password" value={form.newPassword} onChange={onChange} error={errors.newPassword} />
        <FormField label="Confirm new password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={onChange} error={errors.confirm} />
      </div>
      <div className="m1-form-actions">
        <button type="submit" className="m1-btn m1-btn-secondary" disabled={saving}>
          {saving ? "Updating…" : "Change password"}
        </button>
      </div>
    </form>
  );
}
