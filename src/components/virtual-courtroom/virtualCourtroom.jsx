import React from 'react'
import styles from './virtualCourtroom.module.css'

const VirtualCourtroom = () => {
  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Virtual Courtroom Simulator</h1>
        <p>
          Analyze contracts, compare documents, and streamline your legal workflow with precision AI.
        </p>
      </section>
    </div>
  );
};
export default VirtualCourtroom;
