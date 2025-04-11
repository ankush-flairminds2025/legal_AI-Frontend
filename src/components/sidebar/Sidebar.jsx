import { Link } from "react-router-dom";
import styles from "./Sidebar.module.css";
import { useState, useEffect } from "react";


const Sidebar = () => {
  const [selectedFeature, setSelectedFeature] = useState("");


  const changeFeature = (feature) => {
    setSelectedFeature(feature);
  };
  

  return (
    <div className={styles.sidebar}>
      {/* <h2 className={styles.title}>Menu</h2> */}
      <br />
      <img className = {styles.logo} src="src\components\sidebar\templates\Wadia Ghandy (1).png" alt="" />
      <div>
        <Link to="/legal-drafting" className={styles.link} onClick={() => changeFeature("legal-drafting")}>
          <div
            className={`${styles.listItem} ${selectedFeature === "legal-drafting" ? styles.active : ""}`}
            title="Draft Real Estate legal documents."
          >
            Legal Drafting
          </div>
        </Link>
        <Link to="/analysis" className={styles.link} onClick={() => changeFeature("analysis")}>
          <div
            className={`${styles.listItem} ${selectedFeature === "analysis" ? styles.active : ""}`}
            title="Create analysis of uploaded document."
          >
            Analysis
          </div>
        </Link>
        <Link to="/compare-documents" className={styles.link} onClick={() => changeFeature("compare_documents")}>
          <div className={`${styles.listItem} ${selectedFeature === "compare_documents" ? styles.active : ""}`}
            title="Get comparison between two legal documents.">
            Document Comparator
          </div>
        </Link>
        <Link to="/legal-bot" className={styles.link} onClick={() => changeFeature("legal_bot")}>
          <div className={`${styles.listItem} ${selectedFeature === "legal_bot" ? styles.active : ""}`}
            title="Get answers to your legal questions">
            Legal Bot
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;