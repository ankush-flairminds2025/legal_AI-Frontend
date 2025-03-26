import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";
import styles from "./Summary.module.css";

const SummaryPage = () => {
  const [file, setFile] = useState(null);
  const [analysisType, setAnalysisType] = useState("");
  const [result, setResult] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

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

  const handleAnalyze = async () => {
    if (file && analysisType!=="") {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("analysis_type", analysisType);
      setShowPopup(true);
      setIsFetching(true);
      setResult("");

      try {
        const response = await axios.post("http://127.0.0.1:8000/api/summary/summarize_file", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        
        setResult(response.data);
      } catch (error) {
        setResult("Error analyzing file.");
        console.error("Error analyzing file:", error);
      } finally {
        setIsFetching(false);
      }
    }
    else{
      alert("Please upload a file & select analysis type");
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Legal Data Analysis</h1>
      <div className={styles.card}>
        <div
          {...getRootProps()}
          className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
        >
          <input {...getInputProps()} />
          <UploadCloud className={styles.icon} />
          <p>Drag & drop a document here, or click to select</p>
          {file && <p className={styles.fileName}>{file.name}</p>}
        </div>

        <div className={styles.buttonContainer}>
          <select
            value={analysisType}
            onChange={(e) => setAnalysisType(e.target.value)}
            className={styles.dropdown}
          > 
            <option value="">Select analysis type:</option>
            <option value="summary">Summary</option>
            <option value="intent">Intent</option>
            <option value="legal_analysis">Legal Analysis</option>
          </select>
        </div>
        <div className={styles.buttonContainer}>
        <button onClick={handleAnalyze} className={styles.analyzeButton}>
          Send
        </button>
        </div>
      </div>

      {showPopup && (
        <div className={styles.popupOverlay}>
          <div className={styles.popup}>
            <div className={styles.popupHeader}>
              <span>{analysisType}</span>
              <button className={styles.closeButton} onClick={() => setShowPopup(false)}>✖</button>
            </div>
            <div className={styles.popupContent}>
              {isFetching ? <div className={styles.loader}></div> : <div dangerouslySetInnerHTML={{ __html: result }} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryPage;