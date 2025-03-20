import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/sidebar/Sidebar";
import SummaryPage from "./components/summary/Summary";
import LegalDrafting from "./components/legal-drafting/Legal-Drafting";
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
            {/* <Routes path="/Legal-Drafting" element={<LegalDrafting/>} /> */}
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
