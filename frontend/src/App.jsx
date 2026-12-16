
// App shell. SHARED FILE – coordinate before editing.
// Each member adds their routes inside <Routes> below.

import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";

import AuthProvider from "./features/member1/context/AuthProvider";
import { useAuth } from "./features/member1/context/useAuth";
import AppHeader from "./features/member1/components/AppHeader";
import FullPageLoader from "./features/member1/components/FullPageLoader";

import { member1Routes } from "./features/member1/routes";
import { member2Routes } from "./features/member2/routes";
import { member3Routes } from "./features/member3/routes";
import { member4Routes } from "./features/member4/routes";

import { homePathForRole } from "./features/member1/utils/roles";

import "./features/member1/member1.css";

// "/" sends logged-in users to their home page, everyone else to login.
function HomeRedirect() {
  const { user, status } = useAuth();

  if (status === "loading") return <FullPageLoader />;

  return (
    <Navigate
      to={user ? homePathForRole(user.role) : "/login"}
      replace
    />
  );
}

function NotFound() {
  return (
    <div className="m1 m1-page">
      <h1>Page not found</h1>
      <p className="m1-muted">
        The page you're looking for doesn't exist.{" "}
        <Link to="/">Go home</Link>
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppHeader />

        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Routes>
            <Route path="/" element={<HomeRedirect />} />

            {member1Routes()}
            {member2Routes()}
            {member3Routes()}
            {member4Routes()}

            {/* Member 4 (collaboration/messaging/payments) is backend API only */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
