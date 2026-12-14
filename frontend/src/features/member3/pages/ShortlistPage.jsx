import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../member1/api/client";
import { fetchShortlist, removeFromShortlist } from "../api/member3Api";
import CreatorCard from "../components/CreatorCard";

export default function ShortlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    fetchShortlist()
      .then((res) => setItems(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (creator) => {
    setBusyId(creator.userId);
    try {
      await removeFromShortlist(creator.userId);
      setItems((list) => list.filter((i) => i.creator.userId !== creator.userId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="m3 m3-page">
      <div className="m3-title-row">
        <h1>My shortlist</h1>
        <Link className="m3-btn m3-btn-ghost" to="/creators">Find more creators</Link>
      </div>

      {error && <div className="m3-error">{error}</div>}
      {loading && <p className="m3-muted">Loading…</p>}
      {!loading && items.length === 0 && !error && <p className="m3-muted">Your shortlist is empty.</p>}

      <div className="m3-grid">
        {items.map((i) => (
          <CreatorCard key={i.creator.userId} creator={i.creator} busy={busyId === i.creator.userId} onRemove={remove} />
        ))}
      </div>
    </div>
  );
}
