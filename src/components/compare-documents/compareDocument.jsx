import styles from "./compareDocument.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";

const CompareDocumentPage = () => {
    const [file1, setFile1] = useState(null);
    const [file2, setFile2] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [popupContent, setPopupContent] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [comparisonType, setComparisonType] = useState("")
    const onDrop = useCallback(
        (acceptedFiles, index) => {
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
        },
        []
    );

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
        if (!file1 || !file2 || comparisonType==="") {
            setErrorMessage("Please upload two documents before comparing.");
            return;
        }
        setShowPopup(true);
        setIsFetching(true);
        setPopupContent("");

        const formData = new FormData();
        formData.append("file1", file1);
        formData.append("file2", file2);

        if (comparisonType==="redline"){
            try {
                const response = await axios.post("http://127.0.0.1:8000/api/compare-doc/compare_documents", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                setPopupContent(response.data);
            } catch (err) {
                setPopupContent("Error fetching document comparison.");
            } finally {
                setIsFetching(false);
            }
        }
        if (comparisonType==="contextual"){
            console.log('inside contextual')
        
            try {
                const response = await axios.post("http://127.0.0.1:8000/api/compare-doc/compare_documents", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
                setPopupContent(response.data);
            } catch (err) {
                setPopupContent("Error fetching document comparison.");
            } finally {
                setIsFetching(false);
            }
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

            <div className={styles.buttonContainer}>
                <select onClick={(e) => setComparisonType(e.target.value)} name="" id="">
                    <option value="contextual" >Contextual</option>
                    <option value="redline" >Redline</option>
                </select>
            </div>
            <div className={styles.buttonContainer}>
                <button onClick={comparator} className={styles.compareButton} disabled={!file1 || !file2 || comparisonType === ""}>
                    Compare
                </button>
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