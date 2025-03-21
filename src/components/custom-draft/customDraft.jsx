import styles from "./customDraft.module.css";
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import axios from "axios";


const CustomDraftPage = () => {
    const [file, setFile] = useState(null);
    const [documentType, setDocumentType] = useState("");
    const [result, setResult] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [keyValues, setKeyValues] = useState([{ key: "", value: "" }]);
  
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
  
    const handleCustomGeneration = async () => {
      if (file) {
        const formData = new FormData();
        formData.append("sample_file", file);
        formData.append("document_type", documentType);
        setShowPopup(true);
        setIsFetching(true);
        setResult("");
  
        try {
          const response = await axios.post("http://127.0.0.1:8000/api/custom-doc/generate_custom_draft", formData, {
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

    return (
        <div className={styles.container}>
          <h1 className={styles.title}>Create your own custom legal document</h1>
          <div className={styles.card}>
          <h2 className={styles.formHeading}>Upload Template & Add Metadata</h2>
            {/* Title Input */}
            <label className={styles.formLabel}>Title / Document Type</label>
            <textarea
            className={styles.formTextarea}
            placeholder="Enter document Title / Type"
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

            {/* Key-Value Pairs */}
            <div className={styles.keyValueSection}>
            <label className={styles.formLabel}>Metadata</label>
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
            <button onClick={handleCustomGeneration} className={styles.analyzeButton}>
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
    
  
  export default CustomDraftPage;