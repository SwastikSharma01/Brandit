import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink, MapPin } from "lucide-react";
import { adminApi } from "../../api/member1Api";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/Alert";
import Pagination from "./Pagination";
import { formatDate, formatNumber } from "../../utils/roles";

const FILTERS = [
  { value: "PENDING", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
  { value: "UNVERIFIED", label: "Not requested" },
  { value: "ALL", label: "All" },
];

const STATUS_LABEL = { PENDING: "Pending", VERIFIED: "Verified", REJECTED: "Rejected", UNVERIFIED: "Not requested" };

function CreatorCard({ creator, onDecide, busy }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const status = creator.verification?.status || "UNVERIFIED";
  const user = creator.userId || {};

  return (
    <article className="m1-card m1-creator-card">
      <header className="m1-creator-head">
        <div className="m1-avatar" aria-hidden="true">
          {creator.avatarUrl ? <img src={creator.avatarUrl} alt="" /> : (creator.displayName || "?").slice(0, 1).toUpperCase()}
        </div>
        <div className="m1-creator-id">
          <h3>{creator.displayName}</h3>
          <p className="m1-cell-sub">{user.name} · {user.email}</p>
          <p className="m1-cell-sub"><MapPin size={13} aria-hidden="true" /> {creator.city}</p>
        </div>
        <span className={`m1-status m1-verify-pill-${status.toLowerCase()}`}>{STATUS_LABEL[status]}</span>
      </header>

      {creator.bio && <p className="m1-creator-bio">{creator.bio}</p>}

      {creator.categories?.length > 0 && (
        <ul className="m1-chips" aria-label="Niches">
          {creator.categories.map((c) => <li key={c}>{c}</li>)}
        </ul>
      )}

      <div className="m1-platforms">
        {(creator.platforms || []).length === 0 && <p className="m1-muted">No platforms added.</p>}
        {(creator.platforms || []).map((p) => (
          <div className="m1-platform" key={p.platform + p.handle}>
            <span className="m1-platform-name">{p.platform[0] + p.platform.slice(1).toLowerCase()}</span>
            <span>{p.handle}</span>
            <span className="m1-platform-count">{formatNumber(p.followers)}</span>
            {p.url && (
              <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.platform} profile`}>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        ))}
        <div className="m1-platform m1-platform-total">
          <span>Total reach</span><span /><span className="m1-platform-count">{formatNumber(creator.totalFollowers)}</span>
        </div>
      </div>

      <p className="m1-cell-sub">
        {creator.verification?.requestedAt && <>Requested {formatDate(creator.verification.requestedAt)}</>}
        {creator.verification?.reviewedAt && <> · Reviewed {formatDate(creator.verification.reviewedAt)}</>}
      </p>
      {creator.verification?.note && <p className="m1-verify-note"><strong>Note:</strong> {creator.verification.note}</p>}

      {rejecting ? (
        <form
          className="m1-reject-form"
          onSubmit={(e) => {
            e.preventDefault();
            onDecide(user._id, "REJECTED", note);
          }}
        >
          <label htmlFor={`note-${creator._id}`}>Reason shown to the creator</label>
          <textarea id={`note-${creator._id}`} rows={2} required maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Add a link to your Instagram profile so we can confirm follower count" />
          <div className="m1-form-actions">
            <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" onClick={() => setRejecting(false)}>Cancel</button>
            <button type="submit" className="m1-btn m1-btn-danger m1-btn-sm" disabled={busy || !note.trim()}>Reject</button>
          </div>
        </form>
      ) : (
        <div className="m1-form-actions">
          {status !== "VERIFIED" && (
            <>
              <button type="button" className="m1-btn m1-btn-danger-ghost m1-btn-sm" onClick={() => setRejecting(true)} disabled={busy || status === "REJECTED"}>
                Reject
              </button>
              <button type="button" className="m1-btn m1-btn-primary m1-btn-sm" onClick={() => onDecide(user._id, "VERIFIED")} disabled={busy}>
                {busy ? "Saving…" : "Verify"}
              </button>
            </>
          )}
          {status === "VERIFIED" && (
            <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" onClick={() => onDecide(user._id, "UNVERIFIED")} disabled={busy}>
              Revoke verification
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function CreatorVerification() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "PENDING";
  const page = Number(params.get("page")) || 1;

  const [creators, setCreators] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  const queryKey = `${status}|${page}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;
    adminApi
      .listCreators({ status, page, limit: 12 })
      .then((res) => {
        if (!active) return;
        setCreators(res.data);
        setPagination(res.pagination);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setCreators([]);
        setError(getErrorMessage(err));
      })
      .finally(() => active && setLoadedKey(queryKey));
    return () => {
      active = false;
    };
  }, [status, page, queryKey]);

  const decide = async (userId, nextStatus, note = "") => {
    setBusyId(userId);
    setError("");
    setNotice("");
    try {
      const res = await adminApi.verifyCreator(userId, nextStatus, note);
      setNotice(`${res.data.displayName}: ${STATUS_LABEL[nextStatus].toLowerCase()}.`);
      // Drop the card if it no longer matches the current filter.
      setCreators((cs) =>
        status === "ALL" || status === nextStatus
          ? cs.map((c) => (c.userId?._id === userId ? res.data : c))
          : cs.filter((c) => c.userId?._id !== userId)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="m1-stack">
      <div className="m1-segmented" role="tablist" aria-label="Verification status">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={status === f.value}
            className={status === f.value ? "is-active" : ""}
            onClick={() => setParams({ status: f.value })}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>
      <Alert type="success">{notice}</Alert>

      {loading ? (
        <p className="m1-muted">Loading…</p>
      ) : creators.length === 0 ? (
        <div className="m1-empty">
          {status === "PENDING" ? "No verification requests waiting. Nice work." : "No creators in this list."}
        </div>
      ) : (
        <div className="m1-creator-grid">
          {creators.map((c) => (
            <CreatorCard key={c._id} creator={c} onDecide={decide} busy={busyId === c.userId?._id} />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPage={(p) => setParams({ status, page: String(p) })} />
    </div>
  );
}
