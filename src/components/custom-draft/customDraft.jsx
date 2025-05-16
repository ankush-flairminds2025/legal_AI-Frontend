import styles from "./customDraft.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { Link } from "react-router-dom";
import { customDraftApi, uploadDraft } from "../../services/api";

const CustomDraftPage = () => {
  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState("");
  const [result, setResult] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [keyValues, setKeyValues] = useState([{ key: "", value: "" }]);
  const [showCompliancePopup, setShowCompliancePopup] = useState(true);
  const [inputText, setInputText] = useState("");
  const [domainName, setDomainName] = useState("");
  const [fileName, setFileName] = useState("");
  const [isSplitPopup, setIsSplitPopup] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept:
      "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    multiple: false,
  });

  const handleCustomGeneration = async () => {
    if (documentType.trim() !== "") {
      setShowPopup(true);
      setIsFetching(true);
      setResult("");

      try {
        const response = await customDraftApi(file, documentType, inputText, keyValues);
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

  const handleSaveDraftClick = () => {
    setIsSplitPopup(true);
  };

  const handleSaveInPopup = async () => {
    if (!domainName || !fileName) {
      alert("Please provide a domain name and file name.");
      return;
    }

    try {
      // Convert result (HTML string) to a File object
      const blob = new Blob([result], { type: "text/html" });
      const generatedFile = new File([blob], `${fileName}.html`, { type: "text/html" });

      await uploadDraft(generatedFile, domainName, fileName);
      alert("Draft saved successfully!");
      setIsSplitPopup(false); // Revert to full popup
      setDomainName("");
      setFileName("");
    } catch (error) {
      alert("Error saving draft.");
      console.error("Error saving draft:", error);
    }
  };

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
    const fileBlob = new Blob([result], { type: "text/html" });
    element.href = URL.createObjectURL(fileBlob);
    element.download = `${documentType}.html`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleProceed = () => {
    setShowCompliancePopup(false);
  };

  const isSaveDisabled = !domainName || !fileName;

  return (
    <div className={styles.container}>
      {showCompliancePopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <h2 className={styles.compliancePopupContentHeader}>⚠ Compliance Notice</h2>
            <hr className={styles.separator} />
            <p className={styles.compliancePopupContent}>
              The document generated on this page is created through an automated process and may not meet specific legal
              requirements or jurisdictional regulations. This output is intended for reference purposes only and should
              not be considered a legally binding document. We strongly recommend consulting a qualified attorney to
              review and modify the document as per your needs.
            </p>
            <p className={styles.compliancePopupContent}>
              Press <b>"Yes"</b> to proceed with generating a custom document, or <b>"No"</b> to explore pre-vetted legal
              templates for guidance.
            </p>
            <hr className={styles.separator} />
            <div className={styles.popupButtons}>
              <button onClick={handleProceed} className={styles.complianceButton}>
                Yes
              </button>
              <Link to="/legal-drafting" className={styles.link}>
                <button className={styles.complianceButton} title="Explore templates">
                  No
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {!showCompliancePopup && (
        <>
          <section className={styles.hero}>
            <h1>Create your own custom legal document</h1>
            <p>Just upload relevant document, and let the system build airtight drafts for you.</p>
          </section>
          <div className={styles.card}>
            <h2 className={styles.formHeading}>Upload Template & Add Metadata</h2>
            <label className={styles.formLabel}>Document Name</label>
            <textarea
              className={styles.formTextarea}
              placeholder="Name your document"
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            ></textarea>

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

            <div className={styles.keyValueSection}>
              <label className={styles.formLabel}>Add Key Information for the AI to Include:</label>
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
                </div>
              </div>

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

            <div className={styles.buttonContainer}>
              <button onClick={handleCustomGeneration} className={styles.submitButton}>
                Submit
              </button>
            </div>
          </div>
        </>
      )}

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            {isSplitPopup ? (
              <div className={styles.popupSplitContainer}>
                <div className={styles.popupLeftSection}>
                  <div className={styles.popupHeader}>
                    <span>{documentType}</span>
                    <button
                      className={styles.closeButton}
                      onClick={() => setShowPopup(false)}
                    >
                      ✖
                    </button>
                  </div>
                  <div className={styles.popupContent}>
                    {isFetching ? (
                      <div className={styles.loader}></div>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: result }} />
                    )}
                  </div>
                </div>
                <div className={styles.popupRightSection}>
                  <h2 className={styles.formHeading}>Save Your Draft</h2>
                  <label className={styles.formLabel}>Domain Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="Enter domain name (e.g., Legal, Finance)"
                    value={domainName}
                    onChange={(e) => setDomainName(e.target.value)}
                  />
                  <label className={styles.formLabel}>File Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    placeholder="Enter file name"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                  />
                  <div className={styles.buttonContainer}>
                    <button
                      onClick={handleSaveInPopup}
                      className={styles.submitButton}
                      disabled={isSaveDisabled}
                      title={isSaveDisabled ? "Please provide domain name and file name" : ""}
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.popupHeader}>
                  <span>{documentType}</span>
                  <button
                    className={styles.closeButton}
                    onClick={() => setShowPopup(false)}
                  >
                    ✖
                  </button>
                </div>
                <div className={styles.popupContent}>
                  {isFetching ? (
                    <div className={styles.loader}></div>
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: result }} />
                  )}
                  <div className={styles.buttonContainer}>
                    <button
                      className={styles.downloadButton}
                      onClick={handleDownload}
                    >
                      Download
                    </button>
                    <button
                      className={styles.submitButton}
                      onClick={handleSaveDraftClick}
                    >
                      Save Draft
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDraftPage;