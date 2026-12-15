import { Link } from "react-router-dom";
import StarRating from "./StarRating";
import ScoreBreakdown from "./ScoreBreakdown";

// One creator in a list. `onToggleShortlist` is optional.
export default function CreatorCard({ creator, onToggleShortlist, busy, onRemove }) {
  return (
    <article className="m3-card">
      {creator.rank && <span className="m3-rank">#{creator.rank}</span>}
      {creator.match && <span className="m3-score">{creator.match.score}/100</span>}

      <div className="m3-card-head">
        {creator.avatarUrl ? (
          <img className="m3-avatar" src={creator.avatarUrl} alt="" />
        ) : (
          <div className="m3-avatar m3-avatar-empty">{creator.displayName[0]}</div>
        )}
        <div>
          <h3>
            <Link to={`/creators/${creator.userId}`}>{creator.displayName}</Link>
          </h3>
          <div className="m3-muted">
            {creator.city}
            {creator.verificationStatus === "VERIFIED" && " · ✔ Verified"}
          </div>
        </div>
      </div>

      <StarRating average={creator.rating.average} count={creator.rating.count} />

      {creator.bio && <p className="m3-bio">{creator.bio.slice(0, 120)}{creator.bio.length > 120 ? "…" : ""}</p>}

      <div className="m3-tags">
        {creator.categories.map((c) => (
          <span key={c} className="m3-tag">{c}</span>
        ))}
      </div>

      <div className="m3-muted">
        {creator.totalFollowers.toLocaleString("en-IN")} followers
        {creator.platforms.length > 0 && ` · ${creator.platforms.map((p) => p.platform).join(", ")}`}
      </div>

      {creator.match && (
        <>
          <div className="m3-muted">Best match for: {creator.match.campaign.title}</div>
          <ScoreBreakdown match={creator.match} />
        </>
      )}

      <div className="m3-actions">
        <Link className="m3-btn m3-btn-ghost" to={`/creators/${creator.userId}`}>View profile</Link>
        {onToggleShortlist && (
          <button className="m3-btn m3-btn-primary" disabled={busy} onClick={() => onToggleShortlist(creator)}>
            {creator.isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
          </button>
        )}
        {onRemove && (
          <button className="m3-btn m3-btn-danger" disabled={busy} onClick={() => onRemove(creator)}>Remove</button>
        )}
      </div>
    </article>
  );
}
