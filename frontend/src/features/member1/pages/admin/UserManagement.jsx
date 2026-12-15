import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { adminApi } from "../../api/member1Api";
import { getErrorMessage } from "../../api/client";
import { useAuth } from "../../context/useAuth";
import Alert from "../../components/Alert";
import Pagination from "./Pagination";
import { formatDate, roleLabel } from "../../utils/roles";

const profileSummary = (u) => {
  if (!u.profile) return "—";
  if (u.role === "BRAND") return [u.profile.businessName, u.profile.city].filter(Boolean).join(" · ");
  if (u.role === "CREATOR") return [u.profile.displayName, u.profile.city].filter(Boolean).join(" · ");
  return "—";
};

export default function UserManagement() {
  const { user: me } = useAuth();
  const [params, setParams] = useSearchParams();
  const role = params.get("role") || "";
  const status = params.get("status") || "";
  const search = params.get("search") || "";
  const page = Number(params.get("page")) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [suspending, setSuspending] = useState(null); // { id, reason }
  const [busyId, setBusyId] = useState(null);

  const setParam = useCallback(
    (key, value) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== "page") next.delete("page");
        return next;
      });
    },
    [setParams]
  );

  // Debounce search box → URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== search) setParam("search", searchInput.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput, search, setParam]);

  // The list is "loading" until a response for the current filters arrives.
  const queryKey = JSON.stringify({ role, status, search, page });
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;
    adminApi
      .listUsers({ role: role || undefined, status: status || undefined, search: search || undefined, page, limit: 15 })
      .then((res) => {
        if (!active) return;
        setRows(res.data);
        setPagination(res.pagination);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setRows([]);
        setError(getErrorMessage(err));
      })
      .finally(() => active && setLoadedKey(queryKey));
    return () => {
      active = false;
    };
  }, [role, status, search, page, queryKey]);

  const changeStatus = async (id, nextStatus, reason = "") => {
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      const res = await adminApi.setUserStatus(id, nextStatus, reason);
      setRows((rs) => rs.map((r) => (r._id === id ? { ...r, ...res.data } : r)));
      setNotice(res.message);
      setSuspending(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="m1-stack">
      <div className="m1-toolbar">
        <label className="m1-search">
          <Search size={16} aria-hidden="true" />
          <span className="m1-sr-only">Search users</span>
          <input type="search" placeholder="Search name or email" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </label>
        <label className="m1-filter">
          <span className="m1-sr-only">Role</span>
          <select value={role} onChange={(e) => setParam("role", e.target.value)}>
            <option value="">All roles</option>
            <option value="BRAND">Businesses</option>
            <option value="CREATOR">Creators</option>
            <option value="ADMIN">Admins</option>
          </select>
        </label>
        <label className="m1-filter">
          <span className="m1-sr-only">Status</span>
          <select value={status} onChange={(e) => setParam("status", e.target.value)}>
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </label>
      </div>

      <Alert>{error}</Alert>
      <Alert type="success">{notice}</Alert>

      <div className="m1-table-wrap">
        <table className="m1-table">
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Role</th>
              <th scope="col">Profile</th>
              <th scope="col">Joined</th>
              <th scope="col">Status</th>
              <th scope="col"><span className="m1-sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="m1-table-empty">Loading…</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={6} className="m1-table-empty">No users match these filters.</td></tr>
            )}
            {!loading &&
              rows.map((u) => {
                const isMe = u._id === me.id || u._id === me._id;
                const canChange = !isMe && u.role !== "ADMIN";
                const isSuspendingThis = suspending?.id === u._id;
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="m1-cell-main">{u.name}{isMe && <span className="m1-muted"> (you)</span>}</div>
                      <div className="m1-cell-sub">{u.email}</div>
                    </td>
                    <td><span className={`m1-badge m1-role-${u.role.toLowerCase()}`}>{roleLabel(u.role)}</span></td>
                    <td><span className="m1-cell-sub">{profileSummary(u)}</span></td>
                    <td><span className="m1-cell-sub">{formatDate(u.createdAt)}</span></td>
                    <td>
                      <span className={`m1-status m1-status-${u.status.toLowerCase()}`}>{u.status === "ACTIVE" ? "Active" : "Suspended"}</span>
                      {u.status === "SUSPENDED" && u.statusReason && <div className="m1-cell-sub">{u.statusReason}</div>}
                    </td>
                    <td className="m1-cell-actions">
                      {canChange && u.status === "ACTIVE" && !isSuspendingThis && (
                        <button type="button" className="m1-btn m1-btn-danger-ghost m1-btn-sm" onClick={() => setSuspending({ id: u._id, reason: "" })}>
                          Suspend
                        </button>
                      )}
                      {canChange && u.status === "SUSPENDED" && (
                        <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" disabled={busyId === u._id} onClick={() => changeStatus(u._id, "ACTIVE")}>
                          {busyId === u._id ? "…" : "Activate"}
                        </button>
                      )}
                      {isSuspendingThis && (
                        <form
                          className="m1-inline-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            void changeStatus(u._id, "SUSPENDED", suspending.reason);
                          }}
                        >
                          <input
                            ref={(el) => el?.focus()}
                            aria-label={`Reason for suspending ${u.name}`}
                            placeholder="Reason (optional)"
                            value={suspending.reason}
                            maxLength={300}
                            onChange={(e) => setSuspending((s) => ({ ...s, reason: e.target.value }))}
                          />
                          <button type="submit" className="m1-btn m1-btn-danger m1-btn-sm" disabled={busyId === u._id}>Confirm</button>
                          <button type="button" className="m1-btn m1-btn-ghost m1-btn-sm" onClick={() => setSuspending(null)}>Cancel</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <Pagination pagination={pagination} onPage={(p) => setParam("page", String(p))} />
    </div>
  );
}
