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

import { homePathForRole } from "./features/member1/utils/roles";

import "./features/member1/member1.css";

// Redirect logged-in users to their respective home pages.
function HomeRedirect() {
  const { user, status } = useAuth();

  if (status === "loading") {
    return <FullPageLoader />;
  }

  return (
    <Navigate
      to={user ? homePathForRole(user.role) : "/login"}
      replace
    />
  );
}

// Fallback page for unknown routes.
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
            {/* Home */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Member 1: Authentication, Profiles and Admin */}
            {member1Routes()}

            {/* Member 2: Campaigns and Applications */}
            {member2Routes()}

            {/* Member 3: Creator Discovery, Matching and Reviews */}
            {member3Routes()}

            {/* Member 4 routes will be added during integration */}

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}