import { NavLink, Outlet } from "react-router-dom";
import { BadgeCheck, LayoutDashboard, Users } from "lucide-react";

const tabs = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/creators", label: "Creator verification", icon: BadgeCheck },
];

export default function AdminLayout() {
  return (
    <div className="m1 m1-page">
      <header className="m1-page-head">
        <h1>Admin</h1>
      </header>
      <nav className="m1-tabs" aria-label="Admin sections">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `m1-tab ${isActive ? "is-active" : ""}`}>
            <Icon size={16} aria-hidden="true" /> {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
