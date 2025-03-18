import React from "react";
import styles from "./Summary.module.css"; // Import CSS module

const SummaryPage = () => {
  return (
    <div className={styles.summaryContainer}>
      <h1 className={styles.title}>Summary</h1>
      <p className={styles.paragraph}>
        This is the Summary page. More content will be added here soon.
      </p>
    </div>
  );
};

export default SummaryPage;
