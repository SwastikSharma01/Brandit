import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../../member1/api/client";
import { addToShortlist, fetchCampaignMatches, removeFromShortlist } from "../api/member3Api";
import CreatorCard from "../components/CreatorCard";

export default function CampaignMatchesPage() {
  const { id } = useParams();
  const [creators, setCreators] = useState([]);
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    fetchCampaignMatches(id)
      .then((res) => {
        setCreators(res.data);
        setCampaign(res.campaign);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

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
      <Link to="/creators/recommended">← Recommended creators</Link>
      <h1>Campaign matches</h1>

      {campaign && (
        <p className="m3-muted">
          <strong>{campaign.title}</strong> · {campaign.category} · {campaign.city} · Budget ₹{campaign.budget.toLocaleString("en-IN")} ·
          Followers {campaign.minFollowers.toLocaleString("en-IN")}–{campaign.maxFollowers.toLocaleString("en-IN")}
        </p>
      )}

      {error && <div className="m3-error">{error}</div>}
      {loading && <p className="m3-muted">Loading…</p>}
      {!loading && creators.length === 0 && !error && (
        <p className="m3-muted">No creators fall inside this campaign's follower range.</p>
      )}

      <div className="m3-grid">
        {creators.map((c) => (
          <CreatorCard key={c.userId} creator={c} busy={busyId === c.userId} onToggleShortlist={toggleShortlist} />
        ))}
      </div>
    </div>
  );
}
