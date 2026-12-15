import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../member1/api/client";
import { addToShortlist, fetchRecommended, removeFromShortlist } from "../api/member3Api";
import CreatorCard from "../components/CreatorCard";

export default function RecommendedCreatorsPage() {
  const [creators, setCreators] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    fetchRecommended()
      .then((res) => {
        setCreators(res.data);
        setCampaigns(res.campaignsUsed);
        setMessage(res.message);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const toggleShortlist = async (creator) => {
    setBusyId(creator.userId);
    try {
      if (creator.isShortlisted) await removeFromShortlist(creator.userId);
      else await addToShortlist(creator.userId);
      setCreators((list) => list.map((c) => (c.userId === creator.userId ? { ...c, isShortlisted: !c.isShortlisted } : c)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="m3 m3-page">
      <div className="m3-title-row">
        <h1>Recommended creators</h1>
        <Link className="m3-btn m3-btn-ghost" to="/creators">Browse all creators</Link>
      </div>
      <p className="m3-muted">Ranked using your active campaigns (niche, location, budget and rating).</p>

      {campaigns.length > 0 && (
        <p>
          Match by campaign:{" "}
          {campaigns.map((c) => (
            <Link key={c.id} className="m3-tag" to={`/campaigns/${c.id}/matches`}>{c.title}</Link>
          ))}
        </p>
      )}

      {error && <div className="m3-error">{error}</div>}
      {loading && <p className="m3-muted">Loading…</p>}
      {!loading && creators.length === 0 && !error && <p className="m3-muted">{message || "No matching creators found."}</p>}

      <div className="m3-grid">
        {creators.map((c) => (
          <CreatorCard key={c.userId} creator={c} busy={busyId === c.userId} onToggleShortlist={toggleShortlist} />
        ))}
      </div>
    </div>
  );
}
