import { useState } from "react";
import styles from "./homePage.module.css";
import { Link } from "react-router-dom";
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel } from "react-icons/fa";

const HomePage = () => {
  const [hoveredFeature, setHoveredFeature] = useState(null); // State for hover effects

  return (
    <div className={styles.container}>
      {/* Hero Section with Gradient Overlay */}
      <section className={styles.hero}>
        <div className={styles.heroOverlay}></div>
        <h1>Empowering Legal Professionals with AI</h1>
        <p>
          Streamline your legal workflow with precision AI: analyze contracts, draft documents, and more.
        </p>
        <Link to="/legal-drafting" className={styles.link}>
          <button className={styles.ctaButton}>Get Started Now</button>
        </Link>
      </section>

      {/* Divider for Visual Separation */}
      <div className={styles.divider}></div>

      {/* Features Section with Hover State */}
      <section className={styles.features}>
        {[
          {
            icon: <FaFileAlt />,
            title: "Legal Drafting",
            description:
              "Draft legally sound documents in seconds—powered by AI trained on real legal datasets. Just upload relevant documents, and let the system build drafts for you.",
            path: "/legal-drafting",
          },
          {
            icon: <FaSearch />,
            title: "Document Analysis",
            description:
              "Upload any legal document and receive an intelligent summary, inferred intent, and AI-generated legal commentary—cutting down hours of review to just minutes.",
            path: "/analysis",
          },
          {
            icon: <FaBalanceScale />,
            title: "Document Comparator",
            description:
              "Instantly compare versions with advanced redlining and contextual difference analysis—no more manual line-by-line reading.",
            path: "/compare-documents",
          },
          {
            icon: <FaRobot />,
            title: "Legal Bot",
            description:
              "Get instant answers to legal queries via your smart AI legal assistant. Trained on case law, contracts, and compliance. It's like having a legal researcher on demand.",
            path: "/legal-bot",
          },
          {
            icon: <FaGavel />,
            title: "Virtual Courtroom",
            description:
              "Simulate courtroom arguments, receive AI feedback on your case presentation, and train for real-world litigation scenarios in a virtual, judgment-free environment.",
            path: "/virtual-courtroom",
          },
        ].map((feature, index) => (
          <Link
            to={feature.path}
            className={styles.link}
            key={index}
            onMouseEnter={() => setHoveredFeature(index)}
            onMouseLeave={() => setHoveredFeature(null)}
          >
            <div
              className={`${styles.featureCard} ${
                hoveredFeature === index ? styles.featureCardHover : ""
              }`}
            >
              <h3>
                {feature.icon} {feature.title}
              </h3>
              <p>{feature.description}</p>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
};

export default HomePage;