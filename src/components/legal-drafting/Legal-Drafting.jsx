import { useState, useEffect } from "react";
import axios from "axios";
import styles from "./Legal-Drafting.module.css";
import { Link } from "react-router-dom";

const LegalDrafting = () => {
  const [data, setData] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState("");
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/legal-draft/draft_document");
        setData(response.data.response);
        setCategories(Object.keys(response.data.response));
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };

    fetchCategories();
  }, []);

  const handleDomainChange = (event) => {
    setSelectedDomain(event.target.value);
    setOptions(data[event.target.value] || []);
    setSelectedOption(null);
  };

  const handleSelect = (option) => {
    setSelectedOption(option);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([popupContent], { type: 'text/html' });
    element.href = URL.createObjectURL(file);
    element.download = selectedOption + ".html";
    document.body.appendChild(element);
    element.click();
  };

  const openPopup = async () => {
    if (!selectedDomain || !selectedOption) {
      alert("Please select a domain and an option before sending.");
      return;
    }

    setShowPopup(true);
    setIsFetching(true);
    setPopupContent("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/query-process/query",
        { domain: selectedDomain, sub_domain: selectedOption, prompt: "This prompt will be ignored." }
      );

      setPopupContent(response.data);
    } catch (err) {
      setPopupContent("Error fetching document.");
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1>AI-Powered Legal Drafting</h1>
        <p>Generate accurate legal documents in seconds. Choose a domain to get started.</p>
      </div>

      {/* {!selectedDomain && (
        <div className={styles.placeholderIllustration}>
          <img src="src\components\legal-drafting\assets\undraw_contract_upwc.svg" alt="Legal drafting" />
        </div>
      )} */}

      <div className={styles.sharedWidthContainer}>
        <div className={styles.dropdownRow}>
          <select
            id="domainDropdown"
            value={selectedDomain}
            onChange={handleDomainChange}
            className={styles.dropdown}
          >
            <option value="" disabled>Select a Domain</option>
            {categories.map((domain) => (
              <option key={domain} value={domain}>{domain}</option>
            ))}
          </select>

          <Link to="/custom-draft" className={styles.link}>
            <button className={styles.customButton} title="Draft custom legal documents.">+ Custom</button>
          </Link>
        </div>

        {selectedDomain && (
          <div className={styles.listContainer}>
            {options.length === 0 ? (
              <p className={styles.emptyState}>No templates available for this domain.</p>
            ) : (
              <>
                <ul className={styles.list}>
                  {options.map((option) => (
                    <li key={option} className={styles.listItem}>
                      <span>{option}</span>
                      <button
                        className={`${styles.selectButton} ${selectedOption === option ? styles.selected : ""}`}
                        onClick={() => handleSelect(option)}
                      >
                        Select
                      </button>
                    </li>
                  ))}
                </ul>
                {selectedOption && <button className={styles.sendButton} onClick={openPopup}>Send</button>}
              </>
            )}
          </div>
        )}
      </div>

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span>{selectedDomain} -- {selectedOption}</span>
              <button className={styles.closeButton} onClick={() => setShowPopup(false)}>✖</button>
            </div>
            <div className={styles.popupContent}>
              {isFetching ? (
                <div className={styles.loader}></div>
              ) : (
                <div dangerouslySetInnerHTML={{ __html: popupContent }} />
              )}
              {!isFetching && (
                <button className={styles.downloadButton} onClick={handleDownload}>Download</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalDrafting;
