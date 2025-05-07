import { useState, useEffect } from "react";
import styles from "./Legal-Drafting.module.css";
import { Link } from "react-router-dom";
import { draftDocumentList, draftDocument,uploadDraft ,retrieveDraft} from "../../services/api";

const LegalDrafting = () => {
  const [data, setData] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadDomain, setUploadDomain] = useState("");
  const [uploadFileName, setUploadFileName] = useState("");
  const [showUploadPopup, setShowUploadPopup] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await draftDocumentList();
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
  };

  const handleSend = async (option) => {
    setSelectedOption(option);
    setShowPopup(true);
    setIsFetching(true);
    setPopupContent("");
  
    try {
      const response = await retrieveDraft(selectedDomain, option); // ✅ Use `option` here
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'text/plain',
      });
  
      const reader = new FileReader();
      reader.onload = () => {
        setPopupContent(reader.result);
      };
      reader.onerror = () => {
        setPopupContent("Error reading the file.");
      };
      reader.readAsText(blob);
    } catch (err) {
      console.error("Error fetching document", err);
      setPopupContent("Error fetching document.");
    } finally {
      setIsFetching(false);
    }
  };
  
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([popupContent], { type: 'text/html' });
    element.href = URL.createObjectURL(file);
    element.download = selectedDomain + ".html";
    document.body.appendChild(element);
    element.click();
  };

  const handleFileChange = (event) => {
    setUploadedFile(event.target.files[0]);
  };

  const handleUploadSubmit = async (event) => {
    event.preventDefault();
    if (!uploadedFile || !uploadDomain || !uploadFileName) {
      alert("Please fill in all fields.");
      return;
    }

    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("domain", uploadDomain);
    formData.append("file_name", uploadFileName);

    try {
      await uploadDraft(uploadedFile,uploadDomain,uploadFileName);
      alert("File uploaded successfully!");
      setShowUploadPopup(false);
    } catch (err) {
      console.error("Error uploading file", err);
      alert("Error uploading file.");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1>AI-Powered Legal Drafting</h1>
        <p>Generate accurate legal documents in seconds. Choose a domain to get started.</p>
        <button className={styles.uploadButton} onClick={() => setShowUploadPopup(true)}>
        Upload Draft
      </button>
      </div>
      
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
            <button className={styles.customButton}>+ Custom</button>
          </Link>
        </div>

        {selectedDomain && (
          <div className={styles.listContainer}>
            {options.length === 0 ? (
              <p className={styles.emptyState}>No templates available for this domain.</p>
            ) : (
              <ul className={styles.list}>
                {options.map((option) => (
                  <li key={option} className={styles.listItem}>
                    <span>{option}</span>
                    <button className={styles.sendButton} onClick={() => handleSend(option)}>
                      Send
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      

      {showUploadPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>Upload Draft</span>
              <button className={styles.closeButton} onClick={() => setShowUploadPopup(false)}>✖</button>
            </div>
            <form className={styles.uploadForm} onSubmit={handleUploadSubmit}>
              <input
                type="file"
                onChange={handleFileChange}
                className={styles.fileInput}
              />
              <input
                type="text"
                placeholder="Domain Name"
                value={uploadDomain}
                onChange={(e) => setUploadDomain(e.target.value)}
                className={styles.textInput}
              />
              <input
                type="text"
                placeholder="File Name"
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                className={styles.textInput}
              />
              <button type="submit" className={styles.uploadButton}>Upload</button>
            </form>
          </div>
        </div>
      )}

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>{selectedDomain.replace("_", " ").toUpperCase()} -- {selectedOption.replace("_", " ").toUpperCase()}</span>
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
