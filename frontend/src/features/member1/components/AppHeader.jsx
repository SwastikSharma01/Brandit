import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bookmark, FileText, LogOut, Megaphone, Search, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { roleLabel } from "../utils/roles";

// Top bar shown on every page. Links are role-based so each user only
// sees the features available to them across all four modules.
export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const links = [];
  if (user?.role === "BRAND") {
    links.push({ to: "/brand/campaigns", label: "My Campaigns", icon: Megaphone });
    links.push({ to: "/creators", label: "Find Creators", icon: Search });
    links.push({ to: "/shortlist", label: "Shortlist", icon: Bookmark });
  }
  if (user?.role === "CREATOR") {
    links.push({ to: "/creator/campaigns", label: "Browse Campaigns", icon: Megaphone });
    links.push({ to: "/creator/applications", label: "My Applications", icon: FileText });
  }
  if (user?.role === "ADMIN") {
    links.push({ to: "/admin", label: "Admin", icon: ShieldCheck });
    links.push({ to: "/creators", label: "Creators", icon: Search });
  }
  if (user) links.push({ to: "/profile", label: "Profile", icon: UserRound });

  return (
    <header className="m1 m1-header">
      <Link to="/" className="m1-brandmark">BrandIt</Link>
      <nav className="m1-header-nav" aria-label="Main">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `m1-navlink ${isActive ? "is-active" : ""}`}>
            <Icon size={16} aria-hidden="true" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="m1-header-user">
        {user ? (
          <>
            <span className="m1-header-name">
              {user.name} <span className={`m1-badge m1-role-${user.role.toLowerCase()}`}>{roleLabel(user.role)}</span>
            </span>
            <button type="button" className="m1-btn m1-btn-ghost" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="m1-btn m1-btn-ghost">Log in</Link>
            <Link to="/register" className="m1-btn m1-btn-primary">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}
