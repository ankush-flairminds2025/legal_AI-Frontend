import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import styles from "./login.module.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error on input change
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { email, password } = formData;

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    // Simulate API call for login
    console.log("Login Data:", formData);
    localStorage.setItem("isAuthenticated", "true"); // Mock authentication
    navigate("/"); // Redirect to HomePage
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* <div className={styles.logo}>
        <img src="/FM.jpg" alt="Company Logo" className={styles.logoImage} />
      </div> */}
      <h1 className={styles.title}>Welcome Back</h1>
      <p className={styles.subtitle}>Access your AI-powered legal platform</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} aria-label="Login Form">
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your email"
              aria-required="true"
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className={styles.input}
              placeholder="Enter your password"
              aria-required="true"
            />
          </div>
          <div className={styles.forgotPassword}>
            <Link to="/forgot-password" className={styles.link}>
              Forgot Password?
            </Link>
          </div>
          <motion.button
            type="submit"
            className={styles.submitButton}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            Sign In
          </motion.button>
        </form>
        <p className={styles.linkText}>
          Don't have an account? <Link to="/signup" className={styles.link}>Create Account</Link>
        </p>
      </div>
    </motion.div>
  );
};

export default Login;