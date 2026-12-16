import { Route } from "react-router-dom";
import ProtectedRoute from "../member1/components/ProtectedRoute";
import "./member2.css";
import BrandCampaignDashboard from "./pages/BrandCampaignDashboard";
import CreateCampaignPage from "./pages/CreateCampaignPage";
import EditCampaignPage from "./pages/EditCampaignPage";
import CampaignApplicationsPage from "./pages/CampaignApplicationsPage";
import CampaignDiscoveryPage from "./pages/CampaignDiscoveryPage";
import MyApplicationsPage from "./pages/MyApplicationsPage";

export function member2Routes() {
  return [
    // Brand routes
    <Route key="m2-brand" element={<ProtectedRoute roles={["BRAND"]} />}>
      <Route path="/brand/campaigns" element={<BrandCampaignDashboard />} />
      <Route path="/brand/campaigns/new" element={<CreateCampaignPage />} />
      <Route
        path="/brand/campaigns/:id/edit"
        element={<EditCampaignPage />}
      />
      <Route
        path="/brand/campaigns/:id/applications"
        element={<CampaignApplicationsPage />}
      />
    </Route>,

    // Creator routes
    <Route key="m2-creator" element={<ProtectedRoute roles={["CREATOR"]} />}>
      <Route path="/creator/campaigns" element={<CampaignDiscoveryPage />} />
      <Route
        path="/creator/applications"
        element={<MyApplicationsPage />}
      />
    </Route>,
  ];
}