import { Link } from "react-router-dom";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      <h2 className={styles.title}>Menu</h2>
      <div>
        <div className={styles.listItem} title="Draft Real Estate legal documents.">
          <Link to="/Legal-Drafting" className={styles.link}>
            Legal Drafting
          </Link>
        </div>
        <div className={styles.listItem} title="Create summary of uploaded documents.">
          <Link to="/Summary" className={styles.link}>
            Summary
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;