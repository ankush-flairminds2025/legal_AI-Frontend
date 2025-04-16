import React from 'react'
import styles from './virtualCourtroom.module.css'
import { useState } from "react";
import { Link } from "react-router-dom";
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel } from "react-icons/fa";

const VirtualCourtroom = () => {
  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Virtual Courtroom Simulator</h1>
        <p>
          Analyze contracts, compare documents, and streamline your legal workflow with precision AI.
        </p>
      </section>

      <section className={styles.features}>
          <div className={styles.featureCard}>
            <h3><FaGavel />Entire Simulation</h3>
            <p>
            Upload a case file and Let our AI generate a complete courtroom simulation.
            </p>
          </div>
  
          <div className={styles.featureCard}>
            <h3><FaRobot  />Custom Simulation</h3>
            <p>
              Upload a case file and engage in a conversation with the AI to simulate a real courtroom discussion.
            </p>
          </div>
        </section>
    </div>
  );
};
export default VirtualCourtroom;
