import styles from "./customDraft.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import { customDraftApi } from "../../services/api";


const CustomDraftPage = () => {
    const [file, setFile] = useState(null);
    const [documentType, setDocumentType] = useState("");
    const [result, setResult] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [keyValues, setKeyValues] = useState([{ key: "", value: "" }]);
    const [showCompliancePopup, setShowCompliancePopup] = useState(true);
    const [inputText, setInputText] = useState("")

    const onDrop = useCallback((acceptedFiles) => {
      if (acceptedFiles.length) {
        setFile(acceptedFiles[0]);
      }
    }, []);
  
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop,
      accept: "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      multiple: false,
    });
  
    // Handle file, text, and metadata submission
    const handleCustomGeneration = async () => {
      if (documentType.trim() !== "") {
        setShowPopup(true);
        setIsFetching(true);
        setResult("");

        try {
          const response = await customDraftApi(file,documentType,inputText,keyValues);
          setResult(response.data);
        } catch (error) {
          setResult("Error analyzing file.");
          console.error("Error analyzing file:", error);
        } finally {
          setIsFetching(false);
        }
      } else {
        alert("Please enter a document type.");
      }
    };

    // Handle dynamic key-value input changes
    const addKeyValue = () => {
        setKeyValues([...keyValues, { key: "", value: "" }]);
      };
    
      const handleInputChange = (index, type, value) => {
        const updatedKeyValues = [...keyValues];
        updatedKeyValues[index][type] = value;
        setKeyValues(updatedKeyValues);
      };
    
      const removeKeyValue = (index) => {
        const updatedKeyValues = keyValues.filter((_, i) => i !== index);
        setKeyValues(updatedKeyValues);
      };

      const handleDownload = () => {
        const element = document.createElement("a");
        const file = new Blob([result], { type: 'text/html' });
        element.href = URL.createObjectURL(file);
        element.download = documentType + ".html";
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();
      };

      // Handle compliance popup actions
      const handleProceed = () => {
        setShowCompliancePopup(false); // Hide popup and continue
      };
      // const handleRedirect = () => {
      //   <Link to="/custom-draft" className={styles.link}>
      //   <button className={styles.customButton} title="Draft custom legal documents.">+Custom</button>
      //   </Link>
      // };

    return (
        <div className={styles.container}>
          {/* Compliance Warning Popup */}
          {showCompliancePopup && (
                <div className={styles.popupOverlay}>
                      <div className={styles.popup}>

                      <h2 className={styles.compliancePopupContentHeader}>⚠ Compliance Notice</h2>
                      <hr className={styles.separator} />
                      <p className={styles.compliancePopupContent}>
                          The document generated on this page is created through an automated process and may not meet specific legal 
                          requirements or jurisdictional regulations.
                          This output is intended for reference purposes only and should not be considered a legally binding document. 
                          We strongly recommend consulting a qualified attorney to review and modify the document as per your needs.
                      </p>
                      <p className={styles.compliancePopupContent}>
                          Press <b>"Yes"</b> to proceed with generating a custom document, or <b>"No"</b> to explore pre-vetted legal templates 
                          for guidance.
                      </p>
                      <hr className={styles.separator} />
                        <div className={styles.popupButtons}>
                            <button onClick={handleProceed} className={styles.complianceButton}>Yes</button>
                            <Link to="/legal-drafting" className={styles.link}>
                            <button className={styles.complianceButton} title="">No</button>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
          {!showCompliancePopup &&  (
            <>  
                <section className={styles.hero}>
                        <h1>Create your own custom legal document</h1>
                        <p>Just upload relevant document, and let the system build airtight drafts for you.</p>
                </section>
                <div className={styles.card}>
                <h2 className={styles.formHeading}>Upload Template & Add Metadata</h2>
                  {/* Title Input */}
                  <label className={styles.formLabel}>Document Name</label>
                  <textarea
                  className={styles.formTextarea}
                  placeholder="Name your document"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)} // Update state on change
              ></textarea>

              {/* File Upload */}
              <div
                {...getRootProps()}
                className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
              >
                <input {...getInputProps()} />
                <UploadCloud className={styles.icon} />
                <p>Drag & drop a document here, or click to select</p>
                {file && <p className={styles.fileName}>{file.name}</p>}
              </div>

              <textarea
                  className={styles.inputTextarea}
                  placeholder="Tell the AI what you want in the document..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
              ></textarea>

              {/* Key-Value Pairs */}
              <div className={styles.keyValueSection}>
                <label className={styles.formLabel}>Add Key Information for the AI to Include:</label>
                {/* Example Row */}
                <div className={styles.exampleKeyValueRow}>
                  <span className={styles.exampleLabel}>Example:</span>
                  <div className={styles.keyValueRow}>
                    <input
                      type="text"
                      placeholder="Key"
                      className={`${styles.keyInput} ${styles.exampleInput}`}
                      value="Donor"
                      readOnly
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      className={`${styles.valueInput} ${styles.exampleInput}`}
                      value="XYZ"
                      readOnly
                    />
                    {/* No remove button for example */}
                  </div>
                </div>

                {/* Editable Key-Value Pairs */}
                {keyValues.map((pair, index) => (
                  <div key={index} className={styles.keyValueRow}>
                    <input
                      type="text"
                      placeholder="Key"
                      className={styles.keyInput}
                      value={pair.key}
                      onChange={(e) => handleInputChange(index, "key", e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Value"
                      className={styles.valueInput}
                      value={pair.value}
                      onChange={(e) => handleInputChange(index, "value", e.target.value)}
                    />
                    <button
                      onClick={() => removeKeyValue(index)}
                      className={styles.removeButton}
                    >
                      ✖
                    </button>
                  </div>
                ))}
                <button onClick={addKeyValue} className={styles.addKeyValueButton}>
                  + Add Key-Value
                </button>
              </div>

              {/* Submit Button */}
              <div className={styles.buttonContainer}>
                <button onClick={handleCustomGeneration} className={styles.submitButton}>
                  Submit
                </button>
              </div>
            </div>
            </>
            )}
      {/* Popup */}
      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span>{documentType}</span>
              <button className={styles.closeButton} onClick={() => setShowPopup(false)}>✖</button>
            </div>
            <div className={styles.popupContent}>
              {isFetching ? <div className={styles.loader}></div> : <div dangerouslySetInnerHTML={{ __html: result }} />}
                            <button className={styles.downloadButton} onClick={handleDownload}>Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDraftPage;