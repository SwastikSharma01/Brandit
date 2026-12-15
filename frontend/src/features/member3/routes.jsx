// Member 3 routes. Use inside <Routes> in App.jsx:  {member3Routes()}
import { Route } from "react-router-dom";
import ProtectedRoute from "../member1/components/ProtectedRoute";
import CreatorDiscoveryPage from "./pages/CreatorDiscoveryPage";
import CreatorDetailPage from "./pages/CreatorDetailPage";
import RecommendedCreatorsPage from "./pages/RecommendedCreatorsPage";
import CampaignMatchesPage from "./pages/CampaignMatchesPage";
import ShortlistPage from "./pages/ShortlistPage";
import "./member3.css";

export function member3Routes() {
  return [
    <Route key="m3-browse" element={<ProtectedRoute roles={["BRAND", "ADMIN"]} />}>
      <Route path="/creators" element={<CreatorDiscoveryPage />} />
      <Route path="/creators/:id" element={<CreatorDetailPage />} />
    </Route>,

    <Route key="m3-brand" element={<ProtectedRoute roles={["BRAND"]} />}>
      <Route path="/creators/recommended" element={<RecommendedCreatorsPage />} />
      <Route path="/campaigns/:id/matches" element={<CampaignMatchesPage />} />
      <Route path="/shortlist" element={<ShortlistPage />} />
    </Route>,
  ];
}
