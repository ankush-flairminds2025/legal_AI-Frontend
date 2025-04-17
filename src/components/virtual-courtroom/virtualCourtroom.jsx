import React, { useRef, useState } from 'react';
import styles from './virtualCourtroom.module.css';
import { FaRobot, FaGavel } from "react-icons/fa";
import axios from "axios";

const VirtualCourtroom = () => {
  const simRef = useRef(null);
  const [mode, setMode] = useState(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [courtType, setCourtType] = useState("");
  const [simulationType, setSimulationType] = useState("");
  const [stages, setStages] = useState([]);
  const [isFetching, setIsFetching] = useState(false);

  const [dialogue, setDialogue] = useState([
    { speaker: "Court", text: "The simulation begins. Your move, counselor." }
  ]);

  const handleFeatureClick = async (type) => {
    if (!uploadedFile || !courtType || !simulationType) {
      alert("Please upload a case file, select the type of court & select the type of simulation");
      return;
    }

    setMode(type);
    setStageIndex(0);
    setUserInput("");
    setIsFetching(true);
    setDialogue([
      { speaker: "Court", text: "The simulation begins. Your move, counselor." }
    ]);

    setTimeout(() => {
      simRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    setStages("")
    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("court", courtType);

    if (simulationType==="entire"){
        try {
          const response = await axios.post(
            "http://127.0.0.1:8000/api/ai-proceedings/ai_proceedings",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          setStages(response.data.conversation || []);
        } catch (error) {
          alert("Error analyzing file. Please try again.");
          console.error(error);
        } finally {
          setIsFetching(false);
        }
      }
      else if (simulationType==="custom") {
        try {
          const response = await axios.post(
            "http://127.0.0.1:8000/api/ai-proceedings/custom/ai_proceedings",
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
          setStages(response.data.conversation || []);
        } catch (error) {
          alert("Error analyzing file. Please try again.");
          console.error(error);
        } finally {
          setIsFetching(false);
        }
      }
    }

  const handleSubmit = () => {
    if (!userInput.trim()) {
      alert("Enter your statement to continue.");
      return;
    }

    const currentStage = stages[stageIndex];
    const nextDialogue = [
      ...dialogue,
      { speaker: "You", text: userInput },
      {
        speaker: currentStage.speaker,
        text: currentStage.speech,
        designation: currentStage.designation
      }
    ];

    setDialogue(nextDialogue);
    setUserInput("");

    if (stageIndex < stages.length - 1) {
      setStageIndex(stageIndex + 1);
    } else {
      setDialogue(prev => [...prev, { speaker: "Court", text: "Simulation complete. Justice has been served!" }]);
    }
  };

  return (
    <div className={styles.container}>
      <section className={styles.hero}>
        <h1>Virtual Courtroom Simulator</h1>
        <p>Analyze contracts, compare documents, and streamline your legal workflow with precision AI.</p>
      </section>

      <section className={styles.inputSection}>
        <div className={styles.inputGroup}>
          <label htmlFor="fileUpload">📁 Upload Document</label>
          <input
            type="file"
            id="fileUpload"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setUploadedFile(e.target.files[0])}
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="courtType">🏛️ Select Court Type</label>
          <select
            id="courtType"
            value={courtType}
            onChange={(e) => setCourtType(e.target.value)}
          >
            <option value="" disabled>Select a court</option>
            <option value="supreme">Supreme Court</option>
            <option value="district">District Court</option>
            <option value="appeals">Court of Appeals</option>
            <option value="family">Family Court</option>
            <option value="civil">Civil Court</option>
          </select>
        </div>
      </section>

      <section className={styles.features}>
        <div
          className={`${styles.featureCard} ${simulationType === 'entire' ? styles.activeCard : ''}`}
          onClick={() => setSimulationType('entire')}
        >
          <h3><FaGavel /> Entire Simulation</h3>
          <p>Upload a case file and let our AI generate a complete courtroom simulation.</p>
        </div>

        <div
          className={`${styles.featureCard} ${simulationType === 'custom' ? styles.activeCard : ''}`}
          onClick={() => setSimulationType('custom')}
        >
          <h3><FaRobot /> Custom Simulation</h3>
          <p>Upload a case file and engage in a courtroom discussion with the AI.</p>
        </div>
      </section>

      <button onClick={() => handleFeatureClick(simulationType)} className={styles.actionBtn}>
        {isFetching ? "Processing..." : "Start Simulation"}
      </button>

      {mode && (
        <section className={styles.simulationSection} ref={simRef}>
          <div className={styles.courtroomLayout}>
            <div className={styles.courtroomRole}>
              <h3>Judge</h3><p>Neutral Authority</p>
            </div>
            <div className={styles.courtroomRole}>
              <h3>Plaintiff</h3><p>You</p>
            </div>
            <div className={styles.courtroomRole}>
              <h3>Defendant</h3><p>Rival</p>
            </div>
            <div className={styles.courtroomRole}>
              <h3>Witness</h3><p>Ready</p>
            </div>
          </div>

          <div className={styles.dialogueBox}>
            {mode === "entire" && Array.isArray(stages) && stages.length > 0 ? (
              <>
                <p><strong>Court:</strong> The simulation begins. Your move, counselor.</p>
                {stages.map((stage, i) => (
                  <p key={i}>
                    <strong>{stage.speaker}{stage.designation ? ` (${stage.designation})` : ''}:</strong> {stage.speech}
                  </p>
                ))}
                <p><strong>Court:</strong> Simulation complete. Justice has been served!</p>
              </>
            ) : mode === "custom" ? (
              <>
                {dialogue.map((line, i) => (
                  <p key={i}>
                    <strong>{line.speaker}{line.designation ? ` (${line.designation})` : ''}:</strong> {line.text}
                  </p>
                ))}
              </>
            ) : (
              <p>Waiting for simulation to start...</p>
            )}
          </div>

          {mode === "custom" && stageIndex < stages.length && (
            <div className={styles.userInput}>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                rows="4"
                placeholder={stages[stageIndex]?.prompt || "Your next statement..."}
              />
              <button className={styles.actionBtn} onClick={handleSubmit}>Submit</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default VirtualCourtroom;
