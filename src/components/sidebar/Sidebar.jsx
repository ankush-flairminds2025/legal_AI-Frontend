import { Link } from "react-router-dom";
import styles from "./sidebar.module.css";

const Sidebar = () => {
  return (
    <div className={styles.sidebar}>
      <h2 className={styles.title}>Menu</h2>
      <ul>
        <li className={styles.listItem} title="Draft Real Estate legal documents.">
          <Link to="/Legal-Drafting" className={styles.link}>
            Legal Drafting
          </Link>
        </li>
        <li className={styles.listItem} title="Create summary of uploaded documents.">
          <Link to="/Summary" className={styles.link}>
            Summary
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;