import { useState, useEffect } from "react";
import styles from "./Legal-Drafting.module.css";
import { Link } from "react-router-dom";
import { draftDocumentList, uploadDraft, retrieveDraft, editLegalDraft } from "../../services/api";
import mammoth from "mammoth"; // For DOCX
import * as XLSX from "xlsx"; // For XLSX
import { Document, Page, pdfjs } from "react-pdf"; // For PDF
import "react-pdf/dist/esm/Page/AnnotationLayer.css"; // Required for react-pdf

// Set PDF.js worker source (required for react-pdf)
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const LegalDrafting = () => {
  const [data, setData] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState("");
  const [options, setOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupContent, setPopupContent] = useState(null); // Store text, HTML, or Blob URL
  const [isFetching, setIsFetching] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadDomain, setUploadDomain] = useState("");
  const [uploadFileName, setUploadFileName] = useState("");
  const [showUploadPopup, setShowUploadPopup] = useState(false);
  const [fileBlob, setFileBlob] = useState(null); // Store Blob for preview/download
  const [fileType, setFileType] = useState(""); // Store file type for rendering
  const [numPages, setNumPages] = useState(null); // For PDF page count
  const [isEditing, setIsEditing] = useState(false); // Track editing state
  const [editContent, setEditContent] = useState(""); // Store editable content
  const [previousContent, setPreviousContent] = useState(null); // Store previous content for comparison

  const fetchCategories = async () => {
    try {
      const response = await draftDocumentList();
      setData(response.data.response);
      setCategories(Object.keys(response.data.response));
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDomainChange = (event) => {
    setSelectedDomain(event.target.value);
    setOptions(data[event.target.value] || []);
  };

  const handlePreview = async (option) => {
    setSelectedOption(option);
    setShowPopup(true);
    setIsFetching(true);
    setPopupContent(null);
    setFileBlob(null);
    setFileType("");
    setIsEditing(false);
    setEditContent("");
    setPreviousContent(null);

    try {
      const response = await retrieveDraft(selectedDomain, option);
      const contentType = response.headers["content-type"] || "application/octet-stream";
      const blob = new Blob([response.data], { type: contentType });

      setFileBlob(blob); // Store Blob for preview/download
      const fileExtension = option.split(".").pop().toLowerCase();
      setFileType(fileExtension);

      if (["txt", "html"].includes(fileExtension)) {
        // Handle text-based files
        const reader = new FileReader();
        reader.onload = () => {
          setPopupContent(reader.result);
          setPreviousContent(reader.result); // Store previous content
        };
        reader.onerror = () => {
          setPopupContent("Error reading the file.");
        };
        reader.readAsText(blob);
      } else if (fileExtension === "pdf") {
        // Handle PDF files
        const url = URL.createObjectURL(blob);
        setPopupContent(url);
      } else if (fileExtension === "docx") {
        // Handle DOCX files
        const arrayBuffer = await blob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPopupContent(result.value);
        setPreviousContent(result.value); // Store previous content
      } else if (fileExtension === "xlsx") {
        // Handle XLSX files
        const arrayBuffer = await blob.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const html = XLSX.utils.sheet_to_html(worksheet);
        setPopupContent(html);
      } else {
        // Unsupported file type
        setPopupContent("This file type cannot be previewed. Please download the file.");
      }
    } catch (err) {
      console.error("Error fetching document", err);
      setPopupContent("Error fetching document.");
    } finally {
      setIsFetching(false);
    }
  };

  const handleDownload = async (option = null) => {
    if (option) {
      // Download from list
      try {
        const response = await retrieveDraft(selectedDomain, option);
        const contentType = response.headers["content-type"] || "application/octet-stream";
        const blob = new Blob([response.data], { type: contentType });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = option;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Error downloading document", err);
        alert("Error downloading document.");
      }
    } else if (fileBlob && selectedOption) {
      // Download from popup
      const url = URL.createObjectURL(fileBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = selectedOption;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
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

    try {
      await uploadDraft(uploadedFile, uploadDomain, uploadFileName);
      setShowUploadPopup(false);
      await fetchCategories();
    } catch (err) {
      console.error("Error uploading file", err);
      alert("Error uploading file.");
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(""); // Initialize textarea as empty
  };

  const handleEditSubmit = async () => {
    try {
      setIsFetching(true);
      // Store current content as previous before updating
      setPreviousContent(popupContent);
      // Call editLegalDraft API with fileBlob, combined domain+filename, and editContent
      const response = await editLegalDraft(fileBlob, selectedDomain + selectedOption, editContent);
      const contentType = response.headers["content-type"] || "application/octet-stream";
      const updatedBlob = new Blob([response.data], { type: contentType });

      setFileBlob(updatedBlob); // Update Blob with new content
      const fileExtension = selectedOption.split(".").pop().toLowerCase();

      if (["txt", "html"].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = () => {
          setPopupContent(reader.result);
          // setEditContent(""); // Clear textarea after successful submit
        };
        reader.readAsText(updatedBlob);
      } else if (fileExtension === "docx") {
        const arrayBuffer = await updatedBlob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPopupContent(result.value);
        // setEditContent(""); // Clear textarea after successful submit
      } else {
        setPopupContent("Updated content cannot be previewed.");
      }
    } catch (err) {
      console.error("Error updating document", err);
      alert("Error updating document.");
      // Preserve previousContent and editContent on error
      setPopupContent(previousContent);
      setEditContent(editContent);
    } finally {
      setIsFetching(false);
      // Keep isEditing true to maintain edit mode
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Revert to previous content if needed
    setPopupContent(previousContent);
    setEditContent(""); // Clear textarea on cancel
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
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
                    <div>
                      <button className={styles.sendButton} onClick={() => handlePreview(option)}>
                        Preview
                      </button>
                      <button
                        className={styles.downloadButton}
                        onClick={() => handleDownload(option)}
                        title="Download"
                      >
                        ⬇
                      </button>
                    </div>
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
              <button className={styles.closeButton} onClick={() => setShowUploadPopup(false)}>
                ✖
              </button>
            </div>
            <form className={styles.uploadForm} onSubmit={handleUploadSubmit}>
              <input type="file" onChange={handleFileChange} className={styles.fileInput} />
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
          <div className={styles.popup} style={{ width: isEditing ? "80%" : "60%" }}>
            <div className={styles.popupHeader}>
              <span className={styles.popupTitle}>
                {selectedDomain.replace("_", " ").toUpperCase()} --{" "}
                {selectedOption.replace("_", " ").toUpperCase()}
              </span>
              <button className={styles.closeButton} onClick={() => setShowPopup(false)}>
                ✖
              </button>
            </div>
            <div className={isEditing ? styles.editContainer : styles.popupContent}>
              <div className={isEditing ? styles.contentSection : ""}>
                {isFetching ? (
                  <div className={styles.loader}></div>
                ) : fileType === "pdf" && popupContent ? (
                  <div className={styles.contentWrapper}>
                    <Document
                      file={popupContent}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={(error) => setPopupContent("Error loading PDF.")}
                    >
                      {Array.from(new Array(numPages), (el, index) => (
                        <Page key={`page_${index + 1}`} pageNumber={index + 1} scale={1.0} />
                      ))}
                    </Document>
                  </div>
                ) : fileType === "docx" && popupContent ? (
                  <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                ) : fileType === "xlsx" && popupContent ? (
                  <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                ) : popupContent ? (
                  <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
                ) : (
                  <p>Unable to display content.</p>
                )}
              </div>
              {isEditing && (
                <div className={styles.editSection}>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className={styles.editTextarea}
                    placeholder="Enter your changes here..."
                  />
                  <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                    <button onClick={handleEditSubmit} className={styles.submitButton}>
                      Submit
                    </button>
                    <button onClick={handleCancelEdit} className={styles.downloadButton}>
                      Cancel
                    </button>
                  </div>
                  {previousContent && (
                    <div className={styles.previousContentContainer}>
                      <h4 className={styles.previousContentTitle}>Previous Content:</h4>
                      <div className={styles.previousContentWrapper} dangerouslySetInnerHTML={{ __html: previousContent }} />
                    </div>
                  )}
                  {fileBlob && (
                    <div style={{ marginTop: "10px" }}>
                      <button className={styles.downloadButton} onClick={() => handleDownload()}>
                        Download
                      </button>
                    </div>
                  )}
                </div>
              )}
              {!isEditing && fileBlob && (
                <div>
                  <button className={styles.downloadButton} onClick={() => handleDownload()}>
                    Download
                  </button>
                  {["txt", "html", "docx"].includes(fileType) && (
                    <button className={styles.editButton} onClick={handleEdit}>
                      Edit
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LegalDrafting;