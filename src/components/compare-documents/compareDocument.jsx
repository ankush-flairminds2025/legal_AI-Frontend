import styles from "./compareDocument.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";

const CompareDocumentPage = () => {
    const [file1, setFile1] = useState(null);
    const [file2, setFile2] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [comparisonType, setComparisonType] = useState("");
    const [pdfUrl, setPdfUrl] = useState(null);
    const [comparisonHtml, setComparisonHtml] = useState("");
    const [impactAnalysisData, setImpactAnalysisData] = useState([]);
    const [activeTab, setActiveTab] = useState("comparison");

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
        const variable1 = [
                {
                    "type": "modified",
                    "line_number": 3,
                    "original": "",
                    "modified": "+ The Donor is desirous of gifting the Said Property voluntarily, out of natural love and affection, without any coercion, fraud, or undue influence, to the Donee, who has accepted the same.",
                    "Significance": "Major",
                    "description": "The modified sentence clarifies the intent behind the gift, emphasizing that it is voluntary and not coerced. This change could affect the enforceability of the document if someone contests the gift on grounds of coercion."
                },
                {
                    "type": "added",
                    "line_number": 5,
                    "content": "+1. Donor:",
                    "Significance": "Minor",
                    "description": "This addition is a header for the Donor's information and does not have a significant impact on the overall document."
                },
                {
                    "type": "added",
                    "line_number": 6,
                    "content": "+1. Donee:",
                    "Significance": "Minor",
                    "description": "This addition is a header for the Donee's information and does not have a significant impact on the overall document."
                },
                {
                    "type": "added",
                    "line_number": 7,
                    "content": "+WHEREAS",
                    "Significance": "Major",
                    "description": "The added 'WHEREAS' clause serves as an introductory paragraph, providing context for the subsequent transfers. This change could affect the legal interpretation of the document if someone challenges the purpose or intent behind the gift."
                },
                {
                    "type": "modified",
                    "line_number": 2,
                    "original": "",
                    "modified": "+The necessary stamp duty and registration charges for this Gift Deed shall be borne by the Donor/Donee/both parties as mutually agreed.",
                    "Significance": "Major",
                    "description": "The modified sentence clarifies the responsibility for paying stamp duty and registration charges, potentially affecting the enforceability of the document if someone contests the payment terms."
                },
                {
                    "type": "removed",
                    "line_number": 7,
                    "content": "+WHEREAS",
                    "Significance": "Major",
                    "description": "The added 'WHEREAS' clause serves as an introductory paragraph, providing context for the subsequent transfers. This change could affect the legal interpretation of the document if someone challenges the purpose or intent behind the gift."
                },
            ]

        try {
            if (comparisonType === "redline") {
                setImpactAnalysisData(variable1);
            }
            
        } catch (err) {
            console.log('-->',err)
            setImpactAnalysisData([]);
        } finally {
            setIsFetching(false);
            
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Legal Document Comparator</h1>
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
                <div className={styles.buttonContainer}>
                    <select onChange={(e) => setComparisonType(e.target.value)} value={comparisonType}>
                        <option value="">Select Comparison Type</option>
                        <option value="contextual">Contextual</option>
                        <option value="redline">Redline</option>
                    </select>
                </div>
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
                                <button
                                    onClick={() => setActiveTab("comparison")}
                                    className={`${styles.tabButton} ${activeTab === "comparison" ? styles.activeTab : ""}`}
                                >
                                    Comparison
                                </button>
                                <button
                                    onClick={() => {
                                        setActiveTab("impact");
                                        if (impactAnalysisData.length === 0) {
                                            impactAnalysisFunc();
                                        }
                                    }}
                                    className={`${styles.tabButton} ${activeTab === "impact" ? styles.activeTab : ""}`}
                                >
                                    Impact Analysis
                                </button>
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
                            ) : <div className={styles.analysisList}>
                            {["modified", "added", "removed"].map((category) => {
                              const filtered = impactAnalysisData.filter((item) => item.type === category);
                              if (filtered.length === 0) return null;
                          
                              return (
                                <details key={category} className={styles.groupItem}>
                                  <summary className={styles.groupSummary}>
                                    {category.charAt(0).toUpperCase() + category.slice(1)} ({filtered.length})
                                  </summary>
                                  <div className={styles.groupDetails}>
                                    {filtered.map((item, index) => (
                                      <details key={index} className={styles.analysisItem}>
                                        <summary>
                                          <strong>line {item.line_number}</strong>
                                          {/* {item.line_number !== null && ` on line ${item.line_number}`} */}
                                        </summary>
                                        <div className={styles.analysisDetails}>
                                          {item.original && (
                                            <>
                                              <p><strong>Original:</strong> {item.original}</p>
                                              <p><strong>Modified:</strong> {item.modified}</p>
                                            </>
                                          )}
                                          {item.content && <p><strong>Content:</strong> {item.content}</p>}
                                          <p><strong>Significance:</strong> {item.Significance}</p>
                                          <p><strong>Description:</strong> {item.description}</p>
                                        </div>
                                      </details>
                                    ))}
                                  </div>
                                </details>
                              );
                            })}
                          </div>
                          }
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompareDocumentPage;
