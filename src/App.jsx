import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/sidebar/Sidebar";
import SummaryPage from "./components/summary/Summary";
import LegalDrafting from "./components/legal-drafting/Legal-Drafting";
import CustomDraftPage from "./components/custom-draft/customDraft";
import CompareDocumentPage from "./components/compare-documents/compareDocument"
import LegalBotPage from "./components/legal-bot/LegalBot";
import "./App.css"; // Import global styles

function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/analysis" element={<SummaryPage />} />
            <Route path="/legal-drafting" element={<LegalDrafting />} />
            <Route path="/custom-draft" element={<CustomDraftPage  />} /> 
            <Route path="/compare-documents" element={<CompareDocumentPage/>} />
            <Route path="/legal-bot" element={<LegalBotPage/>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
