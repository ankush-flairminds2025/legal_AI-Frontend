import { Link } from "react-router-dom";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      {/* <h2 className={styles.title}>Menu</h2> */}
      <br />
      <img className = {styles.logo} src="src\components\sidebar\templates\Wadia Ghandy (1).png" alt="" />
      <div>
        <Link to="/legal-drafting" className={styles.link}>
          <div className={styles.listItem} title="Draft Real Estate legal documents.">
            Legal Drafting
          </div>
        </Link>
        <Link to="/analysis" className={styles.link}>
          <div className={styles.listItem} title="Create analysis of uploaded document.">
            Analysis
          </div>
        </Link>
        {/* <Link to="/custom-draft" className={styles.link}>
          <div className={styles.listItem} title="Draft custom legal documents.">
            Custom Draft
          </div>
        </Link> */}
        <Link to="/compare-documents" className={styles.link}>
          <div className={styles.listItem} title="Get comparison between two legal documents.">
            Document Comparator
          </div>
        </Link>
        <Link to="/legal-bot" className={styles.link}>
          <div className={styles.listItem} title="Get answers to your legal questions.">
            Legal Bot
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;