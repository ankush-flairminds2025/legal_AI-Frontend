import { Link, useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.css";
import { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";

const Sidebar = () => {
  const [selectedFeature, setSelectedFeature] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const changeFeature = (feature) => {
    setSelectedFeature(feature);
    setMenuOpen(false);
    setShowDropdown(false);
  };

  const handleDropdownSelect = (option) => {
    setSelectedFeature("compare_documents");
    setMenuOpen(false);
    setShowDropdown(false);
    navigate("/compare-documents", { state: { comparisonType: option } });
  };

  const handleComparatorClick = () => {
    setSelectedFeature("compare_documents");
    setShowDropdown(!showDropdown);
    // Navigate with default comparisonType if not selecting from dropdown
    navigate("/compare-documents", { state: { comparisonType: "contextual" } });
  };

  return (
    <div className={styles.navbar} role="navigation" aria-label="Main navigation">
      <Link
        to="/"
        className={styles.logoLink}
        onClick={() => changeFeature("")}
        aria-label="Home"
      >
        <img className={styles.logo} src="/FM.jpg" alt="Company Logo" />
      </Link>

      <div
        className={styles.menuToggle}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </div>

      <div className={`${styles.navLinks} ${menuOpen ? styles.open : ""}`}>
        <Link
          to="/legal-drafting"
          className={styles.link}
          onClick={() => changeFeature("legal-drafting")}
          aria-label="Legal Drafting"
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "legal-drafting" ? styles.active : ""
            }`}
          >
            Legal Drafting
          </div>
        </Link>

        {/* <Link
          to="/analysis"
          className={styles.link}
          onClick={() => changeFeature("analysis")}
          aria-label="Analysis"
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "analysis" ? styles.active : ""
            }`}
          >
            Analysis
          </div>
        </Link> */}

        <Link
          to="/document-assistant"
          className={styles.link}
          onClick={() => changeFeature("document-assistant")}
          aria-label="Document Assistant"
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "document-assistant" ? styles.active : ""
            }`}
          >
            Document Assistant
          </div>
        </Link>

        <div className={styles.dropdownContainer}>
          <div
            className={`${styles.link} ${styles.listItem} ${
              selectedFeature === "compare_documents" ? styles.active : ""
            }`}
            onClick={handleComparatorClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && handleComparatorClick()}
          >
            Document Comparator
          </div>

          {showDropdown && (
            <div className={styles.dropdown}>
              <div
                className={styles.dropdownItem}
                onClick={() => handleDropdownSelect("contextual")}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleDropdownSelect("contextual")
                }
              >
                Contextual
              </div>
              <div
                className={styles.dropdownItem}
                onClick={() => handleDropdownSelect("redline")}
                role="menuitem"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleDropdownSelect("redline")
                }
              >
                Redline
              </div>
            </div>
          )}
        </div>

        <Link
          to="/legal-bot"
          className={styles.link}
          onClick={() => changeFeature("legal_bot")}
          aria-label="Legal Bot"
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "legal_bot" ? styles.active : ""
            }`}
          >
            Legal Bot
          </div>
        </Link>

        <Link
          to="/virtual-courtroom"
          className={styles.link}
          onClick={() => changeFeature("virtual_courtroom")}
          aria-label="Virtual Courtroom"
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "virtual_courtroom" ? styles.active : ""
            }`}
          >
            Virtual Courtroom
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;