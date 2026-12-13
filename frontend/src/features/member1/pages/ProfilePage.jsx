import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { userApi } from "../api/member1Api";
import { getErrorMessage, getFieldErrors } from "../api/client";
import Alert from "../components/Alert";
import BrandProfileForm from "./profile/BrandProfileForm";
import CreatorProfileForm from "./profile/CreatorProfileForm";
import VerificationCard from "./profile/VerificationCard";
import ChangePasswordForm from "./profile/ChangePasswordForm";
import { formatDate, roleLabel } from "../utils/roles";

export default function ProfilePage() {
  const { user, profile, setSession, setProfile } = useAuth();
  const location = useLocation();

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(
    location.state?.welcome ? { type: "success", text: "Welcome to BrandIt! Complete your profile so others can find you." } : { type: "", text: "" }
  );
  const [fieldErrors, setFieldErrors] = useState({});

  const save = async (payload) => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    setFieldErrors({});
    try {
      const { data } = await userApi.updateProfile(payload);
      setSession({ user: data.user, profile: data.profile });
      setMessage({ type: "success", text: "Profile saved." });
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setMessage({ type: "error", text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const isCreator = user.role === "CREATOR";
  const isBrand = user.role === "BRAND";

  return (
    <div className="m1 m1-page">
      <header className="m1-page-head">
        <div>
          <h1>My profile</h1>
          <p className="m1-muted">
            {user.email} · {roleLabel(user.role)} account · Joined {formatDate(user.createdAt)}
          </p>
        </div>
      </header>

      <Alert type={message.type}>{message.text}</Alert>

      {isCreator && <VerificationCard profile={profile} onUpdated={setProfile} />}

      {(isBrand || isCreator) && (
        <section className="m1-card" aria-labelledby="m1-profile-title">
          <h2 id="m1-profile-title">{isBrand ? "Business details" : "Creator details"}</h2>
          {isBrand ? (
            <BrandProfileForm key={profile?._id || "new"} user={user} profile={profile} onSave={save} saving={saving} fieldErrors={fieldErrors} />
          ) : (
            <CreatorProfileForm key={profile?._id || "new"} user={user} profile={profile} onSave={save} saving={saving} fieldErrors={fieldErrors} />
          )}
        </section>
      )}

      <section className="m1-card" aria-labelledby="m1-security-title">
        <h2 id="m1-security-title">Password &amp; security</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
