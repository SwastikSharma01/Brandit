
import { BrowserRouter, Routes } from "react-router-dom";
import {
  AuthProvider,
  AppHeader,
  member1Routes,
} from "./features/member1";
import { member3Routes } from "./features/member3";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppHeader />

        <Routes>
          {member1Routes()}
          {member3Routes()}
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
