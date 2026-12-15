import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../member1/context/useAuth";
import { getErrorMessage } from "../../member1/api/client";
import { addToShortlist, fetchCreators, removeFromShortlist } from "../api/member3Api";
import CreatorCard from "../components/CreatorCard";

const EMPTY = { search: "", city: "", category: "", minFollowers: "", maxFollowers: "", minRating: "", verifiedOnly: false, sort: "rating" };

export default function CreatorDiscoveryPage() {
  const { user } = useAuth();
  const isBrand = user.role === "BRAND";

  const [form, setForm] = useState(EMPTY); // what the user is typing
  const [filters, setFilters] = useState(EMPTY); // what was applied
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Only send filters that have a value
      const params = { page, limit: 9 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== "" && v !== false) params[k] = v;
      });
      setResult(await fetchCreators(params));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setFilters(form);
  };

  const clearFilters = () => {
    setForm(EMPTY);
    setFilters(EMPTY);
    setPage(1);
  };

  const toggleShortlist = async (creator) => {
    setBusyId(creator.userId);
    try {
      if (creator.isShortlisted) await removeFromShortlist(creator.userId);
      else await addToShortlist(creator.userId);
      setResult((r) => ({
        ...r,
        data: r.data.map((c) => (c.userId === creator.userId ? { ...c, isShortlisted: !c.isShortlisted } : c)),
      }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const pagination = result.pagination;

  return (
    <div className="m3 m3-page">
      <div className="m3-title-row">
        <h1>Discover creators</h1>
        {isBrand && (
          <div className="m3-actions">
            <Link className="m3-btn m3-btn-ghost" to="/creators/recommended">Recommended</Link>
            <Link className="m3-btn m3-btn-ghost" to="/shortlist">My shortlist</Link>
          </div>
        )}
      </div>

      <form className="m3-filters" onSubmit={applyFilters}>
        <input name="search" placeholder="Search name, bio, city or niche" value={form.search} onChange={change} />
        <input name="city" placeholder="City" value={form.city} onChange={change} />
        <input name="category" placeholder="Category / niche" value={form.category} onChange={change} />
        <input name="minFollowers" type="number" min="0" placeholder="Min followers" value={form.minFollowers} onChange={change} />
        <input name="maxFollowers" type="number" min="0" placeholder="Max followers" value={form.maxFollowers} onChange={change} />
        <select name="minRating" value={form.minRating} onChange={change}>
          <option value="">Any rating</option>
          <option value="4">4★ and above</option>
          <option value="3">3★ and above</option>
          <option value="2">2★ and above</option>
        </select>
        <select name="sort" value={form.sort} onChange={change}>
          <option value="rating">Sort: Top rated</option>
          <option value="followers">Sort: Most followers</option>
          <option value="name">Sort: Name</option>
        </select>
        <label className="m3-check">
          <input type="checkbox" name="verifiedOnly" checked={form.verifiedOnly} onChange={change} /> Verified only
        </label>
        <button className="m3-btn m3-btn-primary">Search</button>
        <button type="button" className="m3-btn m3-btn-ghost" onClick={clearFilters}>Clear</button>
      </form>

      {error && <div className="m3-error">{error}</div>}
      {loading && <p className="m3-muted">Loading creators…</p>}
      {!loading && result.data.length === 0 && !error && <p className="m3-muted">No creators match your filters.</p>}

      <div className="m3-grid">
        {result.data.map((c) => (
          <CreatorCard key={c.userId} creator={c} busy={busyId === c.userId} onToggleShortlist={isBrand ? toggleShortlist : undefined} />
        ))}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="m3-pager">
          <button className="m3-btn m3-btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} creators)</span>
          <button className="m3-btn m3-btn-ghost" disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
