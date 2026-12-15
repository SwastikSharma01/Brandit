import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../member1/context/useAuth";
import { getErrorMessage } from "../../member1/api/client";
import { addToShortlist, fetchCreator, fetchReviews, removeFromShortlist } from "../api/member3Api";
import StarRating from "../components/StarRating";
import ReviewForm from "../components/ReviewForm";

export default function CreatorDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isBrand = user.role === "BRAND";

  const [creator, setCreator] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, r] = await Promise.all([fetchCreator(id), fetchReviews(id)]);
      setCreator(c.data);
      setReviews(r.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const toggleShortlist = async () => {
    setBusy(true);
    try {
      if (creator.isShortlisted) await removeFromShortlist(id);
      else await addToShortlist(id);
      setCreator({ ...creator, isShortlisted: !creator.isShortlisted });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error && !creator) {
    return <div className="m3 m3-page"><div className="m3-error">{error}</div><Link to="/creators">Back to creators</Link></div>;
  }
  if (!creator || !reviews) return <div className="m3 m3-page"><p className="m3-muted">Loading…</p></div>;

  return (
    <div className="m3 m3-page">
      <Link to="/creators">← Back to creators</Link>
      {error && <div className="m3-error">{error}</div>}

      <section className="m3-detail">
        <div className="m3-card-head">
          {creator.avatarUrl ? (
            <img className="m3-avatar m3-avatar-lg" src={creator.avatarUrl} alt="" />
          ) : (
            <div className="m3-avatar m3-avatar-lg m3-avatar-empty">{creator.displayName[0]}</div>
          )}
          <div>
            <h1>{creator.displayName}</h1>
            <div className="m3-muted">
              {creator.city}
              {creator.verificationStatus === "VERIFIED" && " · ✔ Verified"}
            </div>
            <StarRating average={reviews.average} count={reviews.count} />
          </div>
        </div>

        {creator.bio && <p>{creator.bio}</p>}

        <p><strong>Followers:</strong> {creator.totalFollowers.toLocaleString("en-IN")}</p>
        {creator.languages.length > 0 && <p><strong>Languages:</strong> {creator.languages.join(", ")}</p>}
        <div className="m3-tags">
          {creator.categories.map((c) => <span key={c} className="m3-tag">{c}</span>)}
        </div>

        <h2>Platforms</h2>
        {creator.platforms.length === 0 ? (
          <p className="m3-muted">No platforms added yet.</p>
        ) : (
          <table className="m3-table">
            <thead><tr><th>Platform</th><th>Handle</th><th>Followers</th></tr></thead>
            <tbody>
              {creator.platforms.map((p) => (
                <tr key={p.platform + p.handle}>
                  <td>{p.platform}</td>
                  <td>{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{p.handle}</a> : p.handle}</td>
                  <td>{p.followers.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {isBrand && (
          <button className="m3-btn m3-btn-primary" disabled={busy} onClick={toggleShortlist}>
            {creator.isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
          </button>
        )}
      </section>

      <section>
        <h2>Reviews ({reviews.count})</h2>
        {reviews.reviews.length === 0 && <p className="m3-muted">No reviews yet.</p>}
        {reviews.reviews.map((r) => (
          <div key={r.id} className="m3-review">
            <div><span className="m3-stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span> <strong>{r.reviewerName}</strong></div>
            <p>{r.comment}</p>
            <div className="m3-muted">{new Date(r.createdAt).toLocaleDateString()}</div>
          </div>
        ))}

        {isBrand && reviews.me.canReview && <ReviewForm creatorUserId={id} onSubmitted={load} />}
        {isBrand && reviews.me.alreadyReviewed && <p className="m3-muted">You have already reviewed this creator.</p>}
        {isBrand && !reviews.me.eligible && !reviews.me.alreadyReviewed && (
          <p className="m3-muted">You can review this creator after you accept their application to one of your campaigns.</p>
        )}
      </section>
    </div>
  );
}
