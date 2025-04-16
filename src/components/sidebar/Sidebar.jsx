import { Link, useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.css";
import { useState } from "react";
import { FaBars } from "react-icons/fa";

const Sidebar = () => {
  const [selectedFeature, setSelectedFeature] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const changeFeature = (feature) => {
    setSelectedFeature(feature);
    setMenuOpen(false);
  };

  const handleDropdownSelect = (option) => {
    setSelectedFeature("compare_documents");
    setMenuOpen(false);
    setShowDropdown(false);
    navigate(`/compare-documents?type=${option}`);
  };

  return (
    <div className={styles.navbar}>
      <Link to="/" className={styles.link} onClick={() => changeFeature("")}>
        <div>
          <img
            className={styles.logo}
            src="src/components/sidebar/templates/FM.jpg"
            alt="Logo"
          />
        </div>
      </Link>

      <div className={styles.menuToggle} onClick={() => setMenuOpen(!menuOpen)}>
        <FaBars />
      </div>

      <div className={`${styles.navLinks} ${menuOpen ? styles.open : ""}`}>
        <Link
          to="/legal-drafting"
          className={styles.link}
          onClick={() => changeFeature("legal-drafting")}
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "legal-drafting" ? styles.active : ""
            }`}
          >
            Legal Drafting
          </div>
        </Link>

        <Link
          to="/analysis"
          className={styles.link}
          onClick={() => changeFeature("analysis")}
        >
          <div
            className={`${styles.listItem} ${
              selectedFeature === "analysis" ? styles.active : ""
            }`}
          >
            Analysis
          </div>
        </Link>

        <div
          className={styles.dropdownContainer}
          onMouseEnter={() => setShowDropdown(true)}
          onMouseLeave={() => setShowDropdown(false)}
        >
          <div
            className={`${styles.link} ${styles.listItem} ${
              selectedFeature === "compare_documents" ? styles.active : ""
            }`}
          >
            Document Comparator
          </div>

          {showDropdown && (
            <div className={styles.dropdown}>
              <div
                className={styles.dropdownItem}
                onClick={() => handleDropdownSelect("contextual")}
              >
                Contextual
              </div>
              <div
                className={styles.dropdownItem}
                onClick={() => handleDropdownSelect("redline")}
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
