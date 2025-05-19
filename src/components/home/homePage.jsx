import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel, FaSun, FaMoon } from "react-icons/fa";
import styles from "./homePage.module.css";

const HomePage = () => {
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const [theme, setTheme] = useState("light");
  const navigate = useNavigate();

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const features = [
    {
      icon: <FaFileAlt />,
      title: "Legal Drafting",
      description: "Draft legally sound documents in seconds—powered by AI trained on real legal datasets. Just upload relevant documents, and let the system build drafts for you.",
      path: "/legal-drafting",
    },
    {
      icon: <FaSearch />,
      title: "Document Analysis",
      description: "Upload any legal document and receive an intelligent summary, inferred intent, and AI-generated legal commentary—cutting down hours of review to just minutes.",
      path: "/analysis",
    },
    {
      icon: <FaBalanceScale />,
      title: "Document Comparator",
      description: "Instantly compare versions with advanced redlining and contextual difference analysis—no more manual line-by-line reading.",
      path: "/compare-documents",
    },
    {
      icon: <FaRobot />,
      title: "Legal Bot",
      description: "Get instant answers to legal queries via your smart AI legal assistant. Trained on case law, contracts, and compliance. It's like having a legal researcher on demand.",
      path: "/legal-bot",
    },
    {
      icon: <FaGavel />,
      title: "Virtual Courtroom",
      description: "Simulate courtroom arguments, receive AI feedback on your case presentation, and train for real-world litigation scenarios in a virtual, judgment-free environment.",
      path: "/virtual-courtroom",
    },
  ];

  const testimonials = [
    {
      quote: "This platform transformed our contract drafting process, saving us hours!",
      author: "Jane Doe, Senior Attorney",
    },
    {
      quote: "The document comparator is a game-changer for version control.",
      author: "John Smith, Legal Consultant",
    },
  ];

  return (
    <div className={styles.container}>
      <button
        className={styles.themeToggle}
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        {theme === "light" ? <FaMoon /> : <FaSun />}
      </button>

      <motion.section
        className={styles.hero}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <div className={styles.heroOverlay}></div>
        <h1 className={styles.heroTitle}>Empowering Legal Professionals with AI</h1>
        <p className={styles.heroText}>
          Streamline your legal workflow with precision AI: analyze contracts, draft documents, and more.
        </p>
        <Link to="/legal-drafting" className={styles.link}>
          <button className={styles.ctaButton}>Get Started Now</button>
        </Link>
      </motion.section>

      <div className={styles.divider}></div>

      <section className={styles.features}>
        {features.map((feature, index) => (
          <Link
            to={feature.path}
            className={styles.link}
            key={index}
            onMouseEnter={() => setHoveredFeature(index)}
            onMouseLeave={() => setHoveredFeature(null)}
            aria-label={`Learn more about ${feature.title}`}
          >
            <motion.div
              className={`${styles.featureCard} ${hoveredFeature === index ? styles.featureCardHover : ""}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && navigate(feature.path)}
            >
              <h3>
                {feature.icon} {feature.title}
              </h3>
              <p>{feature.description}</p>
            </motion.div>
          </Link>
        ))}
      </section>

      <section className={styles.testimonials}>
        <h2>What Our Users Say</h2>
        <div className={styles.testimonialGrid}>
          {testimonials.map((testimonial, index) => (
            <motion.div
              className={styles.testimonialCard}
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: (index + features.length) * 0.1 }}
            >
              <p className={styles.testimonialQuote}>"{testimonial.quote}"</p>
              <p className={styles.testimonialAuthor}>— {testimonial.author}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;