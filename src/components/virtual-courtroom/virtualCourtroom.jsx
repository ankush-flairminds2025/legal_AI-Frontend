import React, { useEffect, useRef, useState } from 'react';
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
  const [sessionId, setSessionId] = useState(null);
  const [dialogue, setDialogue] = useState([]);
  const [userTypedInput, setUserTypedInput] = useState("");
  const [conclude, setConclude] = useState(true);

  const handleFeatureClick = async (type) => {
    if (!uploadedFile || !courtType || !simulationType) {
      alert("Please upload a case file, select the type of court & select the type of simulation");
      return;
    }
  
    setMode(type);
    setStageIndex(0);
    setUserInput("");
    setIsFetching(true);
    setStages([]);
    setDialogue([]);  // Reset dialogue
  
    setTimeout(() => {
      simRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  
    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("court", courtType);
    formData.append("user_role", "prosecutor");
  
    try {
      if (type === "entire") {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/ai-proceedings/ai_proceedings",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        const initialConversation = response.data.conversation || [];
        setDialogue(initialConversation);
      } else {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/custom-ai-proceedings/start_custom_ai_proceedings",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
  
        const initialConversation = response.data.conversation || [];
        setDialogue(initialConversation);  // ✅ Store the starting dialogue
        setSessionId(response.data.session_id);
      }
    } catch (error) {
      alert("Error analyzing file. Please try again.");
      console.error(error);
    } finally {
      setIsFetching(false);
    }
  };
  
  

  const handleSubmit = async () => {
    if (!userInput.trim()) {
      alert("Enter your statement to continue.");
      return;
    }
  
    setUserTypedInput(userInput);
    setIsFetching(true);
  
    const formData = new FormData();
    formData.append("court", courtType);
    formData.append("user_role", "prosecutor");
    formData.append("message", userInput);
    formData.append("session_id", sessionId);
  
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/user-input-custom-ai/start_custom_ai_proceedings/input_custom_ai_proceedings",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
  
      const parsed = response.data.parsed_conversation || [];
  
      // ✅ Append user message and AI response to existing dialogue
      setDialogue(prev => [
        ...prev,
        { speaker: "You", designation: "User", speech: userInput },
        ...parsed
      ]);
    } catch (error) {
      alert("Error analyzing user input. Please try again.");
      console.error(error);
    } finally {
      setIsFetching(false);
      setUserInput("");
    }
  };
  const concludeCourtroom = async () => {

    const formData = new FormData();
    formData.append("session_id", sessionId);
    
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/conclude-custom-ai-proceedings/conclude_custom_ai_proceedings",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
  
      const parsed = response.data.parsed_conversation || [];
  
      // ✅ Append user message and AI response to existing dialogue
      setDialogue(prev => [
        ...prev,
        { speaker: "You", designation: "User", speech: userInput },
        ...parsed
      ]);
      setConclude(false);
    } catch (error) {
      alert("Error analyzing user input. Please try again.");
      console.error(error);
    } finally {
      setIsFetching(false);
      setUserInput("");
    }
  };
  

  useEffect(() => {
    console.log("Current dialogue state:", dialogue);
  }, [dialogue]);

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
            <option value="high">High Court</option>
            <option value="district">District Court</option>
            <option value="appeals">Court of Appeals</option>
            <option value="special">Special Court</option>
            <option value="lok_adaalat">Lok Adaalat</option>
            <option value="tribunal">Tribunal Court</option>
            <option value="family">Family Court</option>
            <option value="civil">Civil Court</option>
            <option value="criminal">Criminal Court</option>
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
            <p><strong>Court:</strong> The simulation begins. Your move, counselor.</p>

            {mode === "entire" && Array.isArray(stages) && stages.length > 0 ? (
              <>
                {stages.map((stage, i) => (
                  <p key={i}>
                    <strong>{stage.speaker}{stage.designation ? ` (${stage.designation})` : ''}:</strong> {stage.speech}
                  </p>
                ))}
                <p><strong>Court:</strong> Simulation complete. Justice has been served!</p>
              </>
            ) : (
              <>
                {dialogue.map((line, i) => (
                  <p key={i}>
                    <strong>{line.speaker}{line.designation ? ` (${line.designation})` : ''}:</strong> {line.speech}
                  </p>
                ))}
              </>
            )}
          </div>

          {mode === "custom" && conclude && (
            <div className={styles.userInput}>
              <textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                rows="4"
                placeholder={"Your next statement..."}
              />
              
              <button className={styles.actionBtn} onClick={handleSubmit}>Submit</button>
              <button className={styles.concludeButton} onClick={concludeCourtroom} >Conclude</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default VirtualCourtroom;
