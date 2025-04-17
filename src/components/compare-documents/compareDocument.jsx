import styles from "./compareDocument.module.css";
import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";
import { Collapse } from "antd";
import { useLocation } from "react-router-dom";

const { Panel } = Collapse;

const getSignificanceColor = (significance) => {
    switch (significance?.toLowerCase()) {
        case "major":
            return "#e74c3c";
        case "minor":
            return "#2ecc71";
        default:
            return "#bdc3c7";
    }
};

const CompareDocumentPage = () => {
    const [file1, setFile1] = useState(null);
    const [file2, setFile2] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    // const [comparisonType, setComparisonType] = useState("");
    const [pdfUrl, setPdfUrl] = useState(null);
    const [comparisonHtml, setComparisonHtml] = useState("");
    const [impactAnalysisData, setImpactAnalysisData] = useState([]);
    const [activeTab, setActiveTab] = useState("comparison");
    const [comparisonType, setComparisonType] = useState('');
    const location = useLocation();

    useEffect(() => {
        const stateType = location.state?.comparisonType;
        if (stateType) {
          setComparisonType(stateType);
        } else {
          // fallback to query param or default
          const params = new URLSearchParams(window.location.search);
          const typeFromUrl = params.get("type");
          if (typeFromUrl) {
            setComparisonType(typeFromUrl);
          }
        }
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
        accept: "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        multiple: false,
    });

    const { getRootProps: getRootProps2, getInputProps: getInputProps2 } = useDropzone({
        onDrop: (files) => onDrop(files, 2),
        accept: "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        multiple: false,
    });

    const comparator = async () => {
        if (!file1 || !file2 || comparisonType === "") {
            setErrorMessage("Please upload two documents and select a comparison type.");
            return;
        }

        setShowPopup(true);
        setIsFetching(true);
        setActiveTab("comparison");

        const formData = new FormData();
        formData.append("file1", file1);
        formData.append("file2", file2);

        try {
            if (comparisonType === "redline") {
                const response = await axios.post("http://127.0.0.1:8000/api/redline-analysis/redline_analysis", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                    responseType: "blob",
                });
                const blob = new Blob([response.data], { type: "application/pdf" });
                const url = URL.createObjectURL(blob);
                setPdfUrl(url);
            } else if (comparisonType === "contextual") {
                const response = await axios.post("http://127.0.0.1:8000/api/compare-doc/compare_documents", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                setComparisonHtml(response.data);
            }
        } catch (err) {
            setComparisonHtml("Error fetching document comparison.");
        } finally {
            setIsFetching(false);
        }
    };

    const impactAnalysisFunc = async () => {
        if (!file1 || !file2 || comparisonType === "") {
            setErrorMessage("Please upload two documents before analyzing.");
            return;
        }

        setIsFetching(true);
        setActiveTab("impact");

        const formData = new FormData();
        formData.append("file1", file1);
        formData.append("file2", file2);
        formData.append("deep_search", true);

        try {
            if (comparisonType === "redline") {
                const response = await axios.post("http://127.0.0.1:8000/api/redline-analysis/redline_analysis", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                const result = response.data;
                if (result.detailed_analysis) {
                    setImpactAnalysisData(result.detailed_analysis);
                } else {
                    setImpactAnalysisData([]);
                }
            }
        } catch (err) {
            setImpactAnalysisData([]);
        } finally {
            setIsFetching(false);
        }
    };

    return (
        <div className={styles.container}>
            <section className={styles.hero}>
                          <h1>Legal Document Comparator - {comparisonType.toUpperCase()}</h1>
                          <p>Upload two documents to get contextual comparison or get a redline analysis.</p>
            </section>
            <div className={styles.uploadContainer}>
                <div className={styles.dropzoneContainer}>
                    <div {...getRootProps1()} className={styles.dropzone}>
                        <input {...getInputProps1()} />
                        <UploadCloud className={styles.icon} />
                        <p>Upload Document 1</p>
                        {file1 && <p className={styles.fileName}>{file1.name}</p>}
                    </div>
                </div>
                <div className={styles.dropzoneContainer}>
                    <div {...getRootProps2()} className={styles.dropzone}>
                        <input {...getInputProps2()} />
                        <UploadCloud className={styles.icon} />
                        <p>Upload Document 2</p>
                        {file2 && <p className={styles.fileName}>{file2.name}</p>}
                    </div>
                </div>
            </div>

            {errorMessage && <p className={styles.error}>{errorMessage}</p>}

            <div className={styles.bar}>
                {/* <div className={styles.buttonContainer}>
                    <select onChange={(e) => setComparisonType(e.target.value)} value={comparisonType}>
                        <option value="">Select Comparison Type</option>
                        <option value="contextual">Contextual</option>
                        <option value="redline">Redline</option>
                    </select>
                </div> */}
                <div className={styles.buttonContainer}>
                    <button onClick={comparator} className={styles.compareButton} disabled={!file1 || !file2 || comparisonType === ""}>
                        Compare
                    </button>
                </div>
            </div>

            {showPopup && (
                <div className={styles.popupOverlay}>
                    <div className={styles.popup}>
                        <div className={styles.popupHeader}>
                            <div className={styles.tabButtons}>
                                {comparisonType==='contextual' ? 
                                    (<div>
                                    <h2>Contextual comparison</h2>
                                    </div>) : (<button
                                    onClick={() => setActiveTab("comparison")}
                                    disabled={isFetching}
                                    className={`${styles.tabButton} ${activeTab === "comparison" ? styles.activeTab : ""}`}
                                >
                                    Comparison
                                </button>)
                                }
                                {comparisonType==='redline' && <button
                                    disabled={isFetching}
                                    onClick={() => {
                                        setActiveTab("impact");
                                        if (impactAnalysisData.length === 0) {
                                            impactAnalysisFunc();
                                        }
                                    }}
                                    className={`${styles.tabButton} ${activeTab === "impact" ? styles.activeTab : ""}`}
                                >
                                    Impact Analysis
                                </button>}
                                
                            </div>
                            <button
                                className={styles.closeButton}
                                onClick={() => {
                                    setShowPopup(false);
                                    setPdfUrl(null);
                                    setComparisonHtml("");
                                    setImpactAnalysisData([]);
                                    setActiveTab("comparison");
                                }}
                            >
                                ✖
                            </button>
                        </div>

                        <div className={styles.popupContent}>
                            {isFetching ? (
                                <div className={styles.loader}></div>
                            ) : activeTab === "comparison" ? (
                                comparisonType === "redline" && pdfUrl ? (
                                    <iframe src={pdfUrl} width="100%" height="500px" />
                                ) : (
                                    <div dangerouslySetInnerHTML={{ __html: comparisonHtml }} />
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
                                                            <span className={styles.dotWrapper}>
                                                                <span
                                                                    className={styles.significanceDot}
                                                                    style={{ backgroundColor: getSignificanceColor(item.Significance) }}
                                                                />
                                                                <span className={styles.significanceLabel}>{item.Significance}</span>
                                                            </span>
                                                        </div>
                                                        <div className={styles.analysisDetails}>
                                                            {item.original && (
                                                                <>
                                                                    <p><strong>Original:</strong> {item.original}</p>
                                                                    <p><strong>Modified:</strong> {item.modified}</p>
                                                                </>
                                                            )}
                                                            {item.content && <p><strong>Content:</strong> {item.content}</p>}
                                                            <p><strong>Description:</strong> {item.description}</p>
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