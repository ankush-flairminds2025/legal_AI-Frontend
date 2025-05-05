import { useState } from "react";
import styles from "./homePage.module.css";
import { Link } from "react-router-dom";
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel } from "react-icons/fa";

const HomePage = () => {
  const [selectedFeature, setSelectedFeature] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Empowering Legal Professionals with AI</h1>
        <p>
          Analyze contracts, draft documents, compare documents, and streamline your legal workflow with precision AI.
        </p>
        <Link to="/legal-drafting" className={styles.link}>
          <button className={styles.button}>Get Started</button>
        </Link>
      </section>

      <section className={styles.features}>
      <Link to="/legal-drafting" className={styles.link}>
        <div className={styles.featureCard}>
          <h3><FaFileAlt /> Legal Drafting</h3>
          <p>
            Draft legally sound documents in seconds—powered by AI trained on real legal datasets. Just upload relevant documents, and let the system build airtight drafts for you.
          </p>
        </div>
      </Link>
      <Link to="/analysis" className={styles.link}>
        <div className={styles.featureCard}>
          <h3><FaSearch /> Document Analysis</h3>
          <p>
            Upload any legal document and receive an intelligent summary, inferred intent, and AI-generated legal commentary—cutting down hours of review to just minutes.
          </p>
        </div>
      </Link>
      <Link to="/compare-documents" className={styles.link}>
        <div className={styles.featureCard}>
          <h3><FaBalanceScale /> Document Comparator</h3>
          <p>
            Instantly compare versions with advanced redlining and contextual difference analysis—no more manual line-by-line reading. Get a legal comparison on each line difference.
          </p>
        </div>
      </Link>
      <Link to="/legal-bot" className={styles.link}>
        <div className={styles.featureCard}>
          <h3><FaRobot /> Legal Bot</h3>
          <p>
            Get instant answers to legal queries via your smart AI legal assistant. Trained on case law, contracts, and compliance language—it's like having a legal researcher on demand.
          </p>
        </div>
      </Link>  
      <Link to="/virtual-courtroom" className={styles.link}>
        <div className={styles.featureCard}>
          <h3><FaGavel /> Virtual Courtroom</h3>
          <p>
            Simulate courtroom arguments, receive AI feedback on your case presentation, and train for real-world litigation scenarios in a virtual, judgment-free environment.
          </p>
        </div>
      </Link>
      </section>
    </div>
  );
};

export default HomePage;
