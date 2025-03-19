import { Link } from "react-router-dom";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      <h2 className={styles.title}>Menu</h2>
      <div>
        <Link to="/Legal-Drafting" className={styles.link}>
          <div className={styles.listItem} title="Draft Real Estate legal documents.">
            Legal Drafting
          </div>
        </Link>
        <Link to="/Summary" className={styles.link}>
          <div className={styles.listItem} title="Create summary of uploaded documents.">
            Summary
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;