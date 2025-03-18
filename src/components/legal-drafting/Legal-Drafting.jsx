import { useState, useEffect } from "react";
import axios from "axios";
import styles from "./Legal-Drafting.module.css";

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
        const response = await axios.get("http://127.0.0.1:8000/draft_document");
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
        "http://127.0.0.1:8000/query",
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
      <h1 className={styles.title}>Legal Drafting</h1>

      <label htmlFor="domainDropdown" className={styles.dropdownLabel}>Select Domain: </label>
      <select id="domainDropdown" value={selectedDomain} onChange={handleDomainChange} className={styles.dropdown}>
        <option value="" disabled>Select a Domain</option>
        {categories.map((domain) => (
          <option key={domain} value={domain}>{domain}</option>
        ))}
      </select>

      {selectedDomain && (
        <div className={styles.listContainer}>
          <ul className={styles.list}>
            {options.map((option) => (
              <li key={option} className={styles.listItem}>
                <button className={`${styles.selectButton} ${selectedOption === option ? styles.selected : ""}`} onClick={() => handleSelect(option)}>Select</button>
                <span>{option}</span>
              </li>
            ))}
          </ul>
          {selectedOption && <button className={styles.sendButton} onClick={openPopup}>Send</button>}
        </div>
      )}

      {/* Popup */}
      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span>{selectedDomain} {'--'} {selectedOption}</span>
              <button className={styles.closeButton} onClick={() => setShowPopup(false)}>✖</button>
            </div>
            <div className={styles.popupContent}>
              {isFetching ? <div className={styles.loader}></div> : <div dangerouslySetInnerHTML={{ __html: popupContent }} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalDrafting;
