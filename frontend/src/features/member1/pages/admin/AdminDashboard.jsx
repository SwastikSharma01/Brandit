import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../api/member1Api";
import { getErrorMessage } from "../../api/client";
import Alert from "../../components/Alert";
import FullPageLoader from "../../components/FullPageLoader";
import { formatNumber } from "../../utils/roles";

function Stat({ label, value, to, tone }) {
  const body = (
    <>
      <span className="m1-stat-label">{label}</span>
      <span className="m1-stat-value">{formatNumber(value)}</span>
    </>
  );
  return to ? (
    <Link to={to} className={`m1-stat ${tone ? `m1-stat-${tone}` : ""}`}>{body}</Link>
  ) : (
    <div className={`m1-stat ${tone ? `m1-stat-${tone}` : ""}`}>{body}</div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi
      .stats()
      .then((res) => active && setStats(res.data))
      .catch((err) => active && setError(getErrorMessage(err)));
    return () => {
      active = false;
    };
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!stats) return <FullPageLoader label="Loading stats…" />;

  return (
    <div className="m1-stack">
      <section aria-labelledby="m1-stats-users">
        <h2 id="m1-stats-users" className="m1-section-title">Users</h2>
        <div className="m1-stats">
          <Stat label="Total users" value={stats.totalUsers} to="/admin/users" />
          <Stat label="Businesses" value={stats.usersByRole.BRAND} to="/admin/users?role=BRAND" />
          <Stat label="Creators" value={stats.usersByRole.CREATOR} to="/admin/users?role=CREATOR" />
          <Stat label="New in last 7 days" value={stats.newUsersLast7Days} />
          <Stat label="Suspended" value={stats.usersByStatus.SUSPENDED} to="/admin/users?status=SUSPENDED" tone={stats.usersByStatus.SUSPENDED ? "warn" : ""} />
        </div>
      </section>

      <section aria-labelledby="m1-stats-verify">
        <h2 id="m1-stats-verify" className="m1-section-title">Creator verification</h2>
        <div className="m1-stats">
          <Stat label="Awaiting review" value={stats.creatorVerification.PENDING} to="/admin/creators?status=PENDING" tone={stats.creatorVerification.PENDING ? "accent" : ""} />
          <Stat label="Verified" value={stats.creatorVerification.VERIFIED} to="/admin/creators?status=VERIFIED" />
          <Stat label="Rejected" value={stats.creatorVerification.REJECTED} to="/admin/creators?status=REJECTED" />
          <Stat label="Not requested" value={stats.creatorVerification.UNVERIFIED} to="/admin/creators?status=UNVERIFIED" />
        </div>
      </section>
    </div>
  );
}
