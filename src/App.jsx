import { BrowserRouter as Router, Routes, Route,Navigate } from "react-router-dom";
import Sidebar from "./components/sidebar/Sidebar";
import SummaryPage from "./components/summary/Summary";
import LegalDrafting from "./components/legal-drafting/Legal-Drafting";
import CustomDraftPage from "./components/custom-draft/customDraft";
import CompareDocumentPage from "./components/compare-documents/compareDocument"
import LegalBotPage from "./components/legal-bot/LegalBot";
import HomePage from "./components/home/homePage";
import VirtualCourtroom  from "./components/virtual-courtroom/virtualCourtroom";
import DocumentAssistantPage from "./components/document-assistant/documentAssistant";
import SignUp from "./components/user-management/signUp";
import Login from "./components/user-management/login";
import "./App.css"; // Import global styles

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route path="/analysis" element={<SummaryPage />} />
            <Route path="/document-assistant" element={<DocumentAssistantPage />} />
            <Route path="/legal-drafting" element={<LegalDrafting />} />
            <Route path="/custom-draft" element={<CustomDraftPage  />} /> 
            <Route path="/compare-documents" element={<CompareDocumentPage/>} />
            <Route path="/legal-bot" element={<LegalBotPage/>} />
            <Route path="/virtual-courtroom" element={<VirtualCourtroom/>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
