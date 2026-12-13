import { useState } from "react";
import { BadgeCheck, Clock, ShieldAlert, ShieldQuestion } from "lucide-react";
import Alert from "../../components/Alert";
import { userApi } from "../../api/member1Api";
import { getErrorMessage } from "../../api/client";

const COPY = {
  UNVERIFIED: { icon: ShieldQuestion, title: "Not verified yet", text: "Verified creators get a badge and appear higher in brand searches." },
  PENDING: { icon: Clock, title: "Verification pending", text: "An admin is reviewing your profile. This usually takes 1–2 days." },
  VERIFIED: { icon: BadgeCheck, title: "Verified creator", text: "Your profile shows the verified badge to brands." },
  REJECTED: { icon: ShieldAlert, title: "Verification not approved", text: "Update your profile using the note below, then request again." },
};

export default function VerificationCard({ profile, onUpdated }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const status = profile?.verification?.status || "UNVERIFIED";
  const { icon: Icon, title, text } = COPY[status] || COPY.UNVERIFIED;
  const canRequest = status === "UNVERIFIED" || status === "REJECTED";
  const hasPlatforms = (profile?.platforms || []).length > 0;

  const request = async () => {
    setError("");
    setSubmitting(true);
    try {
      const { data } = await userApi.requestVerification();
      onUpdated(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={`m1-card m1-verify m1-verify-${status.toLowerCase()}`} aria-labelledby="m1-verify-title">
      <div className="m1-verify-head">
        <Icon size={28} aria-hidden="true" />
        <div>
          <h2 id="m1-verify-title">{title}</h2>
          <p className="m1-muted">{text}</p>
        </div>
      </div>
      {status === "REJECTED" && profile.verification?.note && (
        <p className="m1-verify-note"><strong>Admin note:</strong> {profile.verification.note}</p>
      )}
      <Alert>{error}</Alert>
      {canRequest && (
        <button type="button" className="m1-btn m1-btn-primary" onClick={request} disabled={submitting || !hasPlatforms}>
          {submitting ? "Submitting…" : status === "REJECTED" ? "Request again" : "Request verification"}
        </button>
      )}
      {canRequest && !hasPlatforms && <p className="m1-field-hint">Add a social platform below and save first.</p>}
    </section>
  );
}
