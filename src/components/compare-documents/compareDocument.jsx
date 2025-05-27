import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, X } from "lucide-react";
import { Collapse } from "antd";
import { useLocation } from "react-router-dom";
import { redlineComparator, contextualComparator, impactAnalysis } from "../../services/api";
import styles from "./compareDocument.module.css";

const { Panel } = Collapse;

const getSignificanceColor = (significance) => {
  switch (significance?.toLowerCase()) {
    case "major":
      return "var(--color-error)";
    case "minor":
      return "var(--color-success)";
    default:
      return "var(--color-neutral)";
  }
};

const CompareDocumentPage = () => {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [comparisonHtml, setComparisonHtml] = useState("");
  const [impactAnalysisData, setImpactAnalysisData] = useState([]);
  const [activeTab, setActiveTab] = useState("comparison");
  const [comparisonType, setComparisonType] = useState("contextual");
  const location = useLocation();

  useEffect(() => {
    const stateType = location.state?.comparisonType || new URLSearchParams(window.location.search).get("type") || "contextual";
    setComparisonType(stateType);
  }, [location.state]);

  const onDrop = useCallback((acceptedFiles, index) => {
    if (acceptedFiles.length !== 1) {
      setErrorMessage("Please upload exactly one file per section.");
      return;
    }
    setErrorMessage("");
    if (index === 1) {
      setFile1(acceptedFiles[0]);
    } else {
      setFile2(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps: getRootProps1, getInputProps: getInputProps1 } = useDropzone({
    onDrop: (files) => onDrop(files, 1),
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: false,
  });

  const { getRootProps: getRootProps2, getInputProps: getInputProps2 } = useDropzone({
    onDrop: (files) => onDrop(files, 2),
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    multiple: false,
  });

  const comparator = async () => {
    if (!file1 || !file2) {
      setErrorMessage("Please upload two documents to compare.");
      return;
    }

    setShowModal(true);
    setIsFetching(true);
    setActiveTab("comparison");

    try {
      if (comparisonType === "redline") {
        const response = await redlineComparator(file1, file2);
        const blob = new Blob([response.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      } else {
        const response = await contextualComparator(file1, file2);
        setComparisonHtml(response.data);
      }
    } catch (err) {
      setComparisonHtml("Error fetching document comparison.");
    } finally {
      setIsFetching(false);
    }
  };

  const impactAnalysisFunc = async () => {
    if (!file1 || !file2) {
      setErrorMessage("Please upload two documents before analyzing.");
      return;
    }

    setIsFetching(true);
    setActiveTab("impact");

    try {
      if (comparisonType === "redline") {
        const response = await impactAnalysis(file1, file2);
        setImpactAnalysisData(response.data.detailed_analysis || []);
      }
    } catch (err) {
      setImpactAnalysisData([]);
    } finally {
      setIsFetching(false);
    }
  };

  const handleComparisonTypeChange = (type) => {
    setComparisonType(type);
    setErrorMessage("");
  };

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1 className="text-4xl font-bold text-primary">
          Document Comparator - {comparisonType.charAt(0).toUpperCase() + comparisonType.slice(1)}
        </h1>
        <p className="text-lg text-subtext mt-4">
          Compare two legal documents with advanced contextual or redline analysis.
        </p>
      </section>

      {errorMessage && (
        <div className={styles.errorAlert}>
          <p>{errorMessage}</p>
          <button onClick={() => setErrorMessage("")} className={styles.errorClose}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className={styles.uploadContainer}>
        <div className={styles.dropzoneContainer}>
          <div {...getRootProps1()} className={styles.dropzone}>
            <input {...getInputProps1()} aria-label="Upload first document" />
            <UploadCloud className={styles.icon} />
            <p>Upload Document 1</p>
            {file1 && <p className={styles.fileName}>{file1.name}</p>}
          </div>
        </div>
        <div className={styles.dropzoneContainer}>
          <div {...getRootProps2()} className={styles.dropzone}>
            <input {...getInputProps2()} aria-label="Upload second document" />
            <UploadCloud className={styles.icon} />
            <p>Upload Document 2</p>
            {file2 && <p className={styles.fileName}>{file2.name}</p>}
          </div>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.dropdownContainer}>
          <button
            className={`${styles.dropdownButton} ${comparisonType === "contextual" ? styles.activeDropdown : ""}`}
            onClick={() => handleComparisonTypeChange("contextual")}
          >
            Contextual
          </button>
          <button
            className={`${styles.dropdownButton} ${comparisonType === "redline" ? styles.activeDropdown : ""}`}
            onClick={() => handleComparisonTypeChange("redline")}
          >
            Redline
          </button>
        </div>
        <button onClick={comparator} className={styles.compareButton} disabled={!file1 || !file2}>
          Compare Documents
        </button>
      </div>

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div className={styles.tabButtons}>
                {comparisonType === "contextual" ? (
                  <h2 className="text-xl font-semibold">Contextual Comparison</h2>
                ) : (
                  <button
                    onClick={() => setActiveTab("comparison")}
                    className={`${styles.tabButton} ${activeTab === "comparison" ? styles.activeTab : ""}`}
                    disabled={isFetching}
                  >
                    Comparison
                  </button>
                )}
                {comparisonType === "redline" && (
                  <button
                    onClick={() => {
                      setActiveTab("impact");
                      if (impactAnalysisData.length === 0) impactAnalysisFunc();
                    }}
                    className={`${styles.tabButton} ${activeTab === "impact" ? styles.activeTab : ""}`}
                    disabled={isFetching}
                  >
                    Impact Analysis
                  </button>
                )}
              </div>
              <button
                className={styles.closeButton}
                onClick={() => {
                  setShowModal(false);
                  setPdfUrl(null);
                  setComparisonHtml("");
                  setImpactAnalysisData([]);
                  setActiveTab("comparison");
                }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <div className={styles.modalContent}>
              {isFetching ? (
                <div className={styles.loader}></div>
              ) : activeTab === "comparison" ? (
                comparisonType === "redline" && pdfUrl ? (
                  <iframe src={pdfUrl} className={styles.pdfViewer} title="Comparison Result" />
                ) : (
                  <div dangerouslySetInnerHTML={{ __html: comparisonHtml }} className={styles.comparisonContent} />
                )
              ) : (
                <Collapse accordion className={styles.impactCollapse}>
                  {["modified", "added", "removed"].map((category) => {
                    const filtered = impactAnalysisData.filter((item) => item.type === category);
                    if (filtered.length === 0) return null;

                    return (
                      <Panel
                        header={
                          <div className={styles.panelHeader}>
                            <strong>{category.toUpperCase()}</strong>
                            <span>Count: {filtered.length}</span>
                          </div>
                        }
                        key={category}
                      >
                        {filtered.map((item, index) => (
                          <div key={index} className={styles.analysisItem}>
                            <div className={styles.analysisSummary}>
                              <strong>Line {item.line_number ?? "N/A"}</strong>
                              <div className={styles.dotWrapper}>
                                <span
                                  className={styles.significanceDot}
                                  style={{ backgroundColor: getSignificanceColor(item.Significance) }}
                                />
                                <span className={styles.significanceLabel}>{item.Significance}</span>
                              </div>
                            </div>
                            <div className={styles.analysisDetails}>
                              {item.original && (
                                <>
                                  <p>
                                    <strong>Original:</strong> {item.original}
                                  </p>
                                  <p>
                                    <strong>Modified:</strong> {item.modified}
                                  </p>
                                </>
                              )}
                              {item.content && (
                                <p>
                                  <strong>Content:</strong> {item.content}
                                </p>
                              )}
                              <p>
                                <strong>Description:</strong> {item.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </Panel>
                    );
                  })}
                </Collapse>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareDocumentPage;