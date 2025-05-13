import { useState, useEffect } from "react";
import styles from "./Legal-Drafting.module.css";
import { Link } from "react-router-dom";
import { draftDocumentList, uploadDraft, retrieveDraft, editLegalDraft } from "../../services/api";
import mammoth from "mammoth"; // For DOCX
import * as XLSX from "xlsx"; // For XLSX
import { Document, Page, pdfjs } from "react-pdf"; // For PDF
import "react-pdf/dist/esm/Page/AnnotationLayer.css"; // Required for react-pdf
import "react-pdf/dist/esm/Page/TextLayer.css";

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
  const [numPagesCurrent, setNumPagesCurrent] = useState(null); // For current PDF page count
  const [numPagesPrevious, setNumPagesPrevious] = useState(null); // For previous PDF page count
  const [isEditing, setIsEditing] = useState(false); // Track editing state
  const [editContent, setEditContent] = useState(""); // Store editable content
  const [previousContent, setPreviousContent] = useState(null); // Store previous content (Blob URL for PDFs)
  const [pdfError, setPdfError] = useState(null); // Track PDF loading errors
  const [isHtmlResponse, setIsHtmlResponse] = useState(false); // Track if response is HTML for PDF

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
    setPdfError(null);
    setNumPagesCurrent(null);
    setNumPagesPrevious(null);
    setIsHtmlResponse(false);

    try {
      const response = await retrieveDraft(selectedDomain, option);
      const contentType = response.headers["content-type"] || "application/octet-stream";
      const blob = new Blob([response.data], { type: contentType });

      setFileBlob(blob);
      const fileExtension = option.split(".").pop().toLowerCase();
      setFileType(fileExtension);

      if (["txt", "html"].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = () => {
          setPopupContent(reader.result);
          setPreviousContent(reader.result);
        };
        reader.onerror = () => {
          setPopupContent("Error reading the file.");
        };
        reader.readAsText(blob);
      } else if (fileExtension === "pdf") {
        const url = URL.createObjectURL(blob);
        console.log("Preview PDF Blob URL:", url);
        setPopupContent(url);
        setPreviousContent(url);
      } else if (fileExtension === "docx") {
        const arrayBuffer = await blob.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setPopupContent(result.value);
        setPreviousContent(result.value);
      } else if (fileExtension === "xlsx") {
        const arrayBuffer = await blob.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const html = XLSX.utils.sheet_to_html(worksheet);
        setPopupContent(html);
      } else {
        setPopupContent("This file type cannot be previewed. Please download the file.");
      }
    } catch (err) {
      console.error("Error fetching document", err);
      setPopupContent("Error fetching document.");
      setPdfError("Failed to fetch document.");
    } finally {
      setIsFetching(false);
    }
  };

  const handleDownload = async (option = null) => {
    if (option) {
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
      setEditContent("");
      setPdfError(null);
      setIsHtmlResponse(false);
    };
  
    const handleEditSubmit = async () => {
      try {
        setIsFetching(true);
        setPdfError(null);
        setIsHtmlResponse(false);
  
        // Store current content as previousContent
        setPreviousContent(popupContent);
  
        // Define fileExtension at the start
        const fileExtension = selectedOption.split(".").pop().toLowerCase();
  
        // Call editLegalDraft API
        const response = await editLegalDraft(fileBlob, selectedDomain + selectedOption, editContent);
        const contentType = response.headers["content-type"] || "application/octet-stream";
  
        if (fileExtension === "pdf") {
          if (contentType.includes("text/html")) {
            // Handle HTML response
            const htmlText = await new Response(response.data).text();
            console.log("HTML Response:", htmlText);
            setPopupContent(htmlText);
            setIsHtmlResponse(true);
            // Do not update fileBlob to keep the original PDF downloadable
          } else if (contentType === "application/pdf") {
            // Handle valid PDF response
            const updatedBlob = new Blob([response.data], { type: contentType });
            setFileBlob(updatedBlob);
            const url = URL.createObjectURL(updatedBlob);
            console.log("Updated PDF Blob URL:", url);
            setPopupContent(url);
          } else {
            throw new Error(`Unexpected content-type: ${contentType}`);
          }
        } else if (["txt", "html"].includes(fileExtension)) {
          const updatedBlob = new Blob([response.data], { type: contentType });
          setFileBlob(updatedBlob);
          const reader = new FileReader();
          reader.onload = () => {
            setPopupContent(reader.result);
          };
          reader.readAsText(updatedBlob);
        } else if (fileExtension === "docx") {
          const updatedBlob = new Blob([response.data], { type: contentType });
          setFileBlob(updatedBlob);
          const arrayBuffer = await updatedBlob.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          setPopupContent(result.value);
        } else {
          setPopupContent("Updated content cannot be previewed.");
        }
      } catch (err) {
        console.error("Error updating document:", err);
        setPdfError(`Failed to update document: ${err.message}`);
        setPopupContent(previousContent); // Revert to previous content
      } finally {
        setIsFetching(false);
        setIsEditing(true);
      }
    };
  
    const handleCancelEdit = () => {
      setIsEditing(false);
      setPopupContent(previousContent);
      setEditContent("");
      setPdfError(null);
      setIsHtmlResponse(false);
    };
  
    const onDocumentLoadSuccessCurrent = ({ numPages }) => {
      setNumPagesCurrent(numPages);
      setPdfError(null);
    };
  
    const onDocumentLoadSuccessPrevious = ({ numPages }) => {
      setNumPagesPrevious(numPages);
    };
  
    const onDocumentLoadError = (error) => {
      console.error("PDF Load Error:", error);
      setPdfError("Failed to load PDF file.");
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
                <button
                  className={styles.closeButton}
                  onClick={() => {
                    // Revoke Blob URLs when closing popup
                    if (popupContent && fileType === "pdf" && !isHtmlResponse) {
                      URL.revokeObjectURL(popupContent);
                    }
                    if (previousContent && fileType === "pdf") {
                      URL.revokeObjectURL(previousContent);
                    }
                    setShowPopup(false);
                    setPopupContent(null);
                    setPreviousContent(null);
                    setPdfError(null);
                    setIsHtmlResponse(false);
                  }}
                >
                  ✖
                </button>
              </div>
              <div className={isEditing ? styles.editContainer : styles.popupContent}>
                <div className={isEditing ? styles.contentSection : ""}>
                  {isFetching ? (
                    <div className={styles.loader}></div>
                  ) : pdfError ? (
                    <p className={styles.errorMessage}>{pdfError}</p>
                  ) : fileType === "pdf" && popupContent && !isHtmlResponse ? (
                    <div className={styles.contentWrapper}>
                      <Document
                        file={popupContent}
                        onLoadSuccess={onDocumentLoadSuccessCurrent}
                        onLoadError={onDocumentLoadError}
                      >
                        {numPagesCurrent &&
                          Array.from(new Array(numPagesCurrent), (el, index) => (
                            <Page key={`page_${index + 1}`} pageNumber={index + 1} scale={1.0} />
                          ))}
                      </Document>
                    </div>
                  ) : fileType === "pdf" && isHtmlResponse ? (
                    <div className={styles.contentWrapper} dangerouslySetInnerHTML={{ __html: popupContent }} />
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
                      placeholder={fileType === "pdf" ? "Enter changes to generate new PDF..." : "Enter your changes here..."}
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
                        {fileType === "pdf" && !isHtmlResponse ? (
                          <div className={styles.previousContentWrapper}>
                            <Document
                              file={previousContent}
                              onLoadSuccess={onDocumentLoadSuccessPrevious}
                              onLoadError={onDocumentLoadError}
                            >
                              {numPagesPrevious &&
                                Array.from(new Array(numPagesPrevious), (el, index) => (
                                  <Page key={`prev_page_${index + 1}`} pageNumber={index + 1} scale={0.5} />
                                ))}
                            </Document>
                          </div>
                        ) : (
                          <div
                            className={styles.previousContentWrapper}
                            dangerouslySetInnerHTML={{ __html: previousContent }}
                          />
                        )}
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
                    <button className={styles.editButton} onClick={handleEdit}>
                      Edit
                    </button>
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