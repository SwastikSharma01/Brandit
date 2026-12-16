
import { Route } from "react-router-dom";

import ProtectedRoute from "../member1/components/ProtectedRoute";

import CollaborationPage from "./CollaborationPage";
import MessagesPage from "./MessagesPage";
import PaymentsPage from "./PaymentsPage";

export function member4Routes() {
  return [
    <Route
      key="member4"
      element={<ProtectedRoute roles={["BRAND", "CREATOR"]} />}
    >
      <Route
        path="/collaborations"
        element={<CollaborationPage />}
      />

      <Route
        path="/messages"
        element={<MessagesPage />}
      />

      <Route
        path="/payments"
        element={<PaymentsPage />}
      />
    </Route>,
  ];
}
