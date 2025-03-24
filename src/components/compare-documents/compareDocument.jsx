import styles from "./compareDocument.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";

const CompareDocumentPage = () => {
    const [files, setFiles] = useState([]); // Store two files
    const [errorMessage, setErrorMessage] = useState("");
    const [result, setResult] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [popupContent, setPopupContent] = useState("");

    // Handle file drop
    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 2) {
            alert("You can only upload up to two documents.");
        } else if (acceptedFiles.length < 2) {
            alert("Please upload two documents.");
        } else {
            setFiles(acceptedFiles);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: "application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        multiple: true, // Allow multiple files
    });

    const comparator = async () => {
        if (files.length !== 2) {
            setErrorMessage("Upload two documents.");
            return;
        }
        setShowPopup(true);
        setIsFetching(true);
        setPopupContent("");
        setErrorMessage(""); // Clear error before sending

        const formData = new FormData();
        formData.append("file1", files[0]);
        formData.append("file2", files[1]);

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/compare-doc/compare_documents", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setPopupContent(response.data);
        } catch (err) {
            setPopupContent("Error fetching document.");
        } finally {
            setIsFetching(false);
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Legal Document Comparator</h1>
            <div className={styles.card}>
                <div
                    {...getRootProps()}
                    className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
                >
                    <input {...getInputProps()} />
                    <UploadCloud className={styles.icon} />
                    <p>Drag & drop two documents here, or click to select</p>
                    {files.length > 0 && (
                        <div className={styles.fileList}>
                            {files.map((file, index) => (
                                <p key={index} className={styles.fileName}>
                                    {file.name}
                                </p>
                            ))}
                        </div>
                    )}
                </div>
                {errorMessage && <p className={styles.error}>{errorMessage}</p>}
                <div className={styles.buttonContainer}>
                    <button onClick={comparator} className={styles.analyzeButton} disabled={files.length !== 2}>
                        Compare
                    </button>
                </div>
            </div>

            {showPopup && (
                <div className={styles.popupOverlay}>
                    <div className={styles.popup}>
                        <div className={styles.popupHeader}>
                            <span>Comparison Result</span>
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

export default CompareDocumentPage;