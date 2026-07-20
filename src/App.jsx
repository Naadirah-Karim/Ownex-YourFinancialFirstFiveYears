import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import RequireAuth from "./components/RequireAuth";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import StrategyTracksPage from "./pages/StrategyTracksPage";
import SimulationLabPage from "./pages/SimulationLabPage";
import LearnHubPage from "./pages/LearnHubPage";
import ProfilePage from "./pages/ProfilePage";

function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Navbar />
        <main className="main">
          <Routes>
            {/* Public Routes */}
            <Route path="/"       element={<LandingPage />} />
            <Route path="/login"  element={<LoginPage />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={<RequireAuth>
              <Dashboard />
                </RequireAuth>} />
            <Route path="/tracks" element={<RequireAuth>
              <StrategyTracksPage />
                </RequireAuth>} />
            <Route path="/lab" element={<RequireAuth>
              <SimulationLabPage />
                </RequireAuth>} />
            <Route path="/learn" element={<RequireAuth>
              <LearnHubPage />
                </RequireAuth>} />
            <Route path="/profile" element={<RequireAuth>
              <ProfilePage />
                </RequireAuth>} />
          </Routes>
        </main>
         <footer className="footer">
          <div className="footer-container">
          <p>© 2026 Ownex — ABSA NextGen Wealth Studio — First Five Years | Designed for South African Professionals. Not Financial Advice.</p>
        </div>
      </footer>
      </div>
    </AuthProvider>
  );
}

export default App;