import React, { useRef, useState } from 'react';
import styles from './virtualCourtroom.module.css';
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel } from "react-icons/fa";

const stages = [
  {
      "speaker": "Adv. Rajan",
      "designation": "Prosecution",
      "speech": "My Lord, the prosecution submits that Mr. Arjun Kapoor has filed a civil suit against Mr. Rakesh Verma claiming illegal possession and trespass of residential flat no. 502."
  },
  {
      "speaker": "Adv. Gupta",
      "designation": "Defendant",
      "speech": "Your Honour, I object to the allegations made by the plaintiff that my client has broken into the property and started residing there without legal documentation."
  },
  {
      "speaker": "Judge",
      "speech": "I will allow this to proceed. Please present your evidence."
  },
  {
      "speaker": "Mr. Kiran Mehta",
      "designation": "Witness",
      "speech": "I saw Mr. Arjun Kapoor purchase the property through a registered sale deed and mutation entry in 2017."
  },
  {
      "speaker": "Mr. Anil Rawal",
      "designation": "Witness",
      "speech": "I was present when Mr. Arjun Kapoor signed the original sale deed and mutation entry in 2017."
  },
  {
      "speaker": "Adv. Shweta Kothari",
      "designation": "Counsel for Plaintiff",
      "speech": "My Lord, we have produced ample evidence to support our claim that Mr. Arjun Kapoor is the sole rightful owner of the said flat."
  },
  {
      "speaker": "Adv. Gupta",
      "designation": "Defendant",
      "speech": "But my client has oral assurances and part payment made to his father, which was promised to him informally before his death."
  }
];

const VirtualCourtroom = () => {
  const simRef = useRef(null);
  const [mode, setMode] = useState(null); // 'entire' | 'custom'
  const [stageIndex, setStageIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [courtType, setCourtType] = useState("");

  const [dialogue, setDialogue] = useState([
    { speaker: "Court", text: "The simulation begins. Your move, counselor." }
  ]);

  const handleFeatureClick = (type) => {
    setMode(type);
    setStageIndex(0);
    setUserInput("");
    setDialogue([
      { speaker: "Court", text: "The simulation begins. Your move, counselor." }
    ]);
    setTimeout(() => {
      simRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSubmit = () => {
    if (!userInput.trim()) {
      alert("Enter your statement to continue.");
      return;
    }

    const currentStage = stages[stageIndex];
    const nextDialogue = [
      ...dialogue,
      { speaker: "You", text: userInput },
      { speaker: currentStage.speaker, text: currentStage.speech, designation: currentStage.designation }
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
        <p>
          Analyze contracts, compare documents, and streamline your legal workflow with precision AI.
        </p>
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
        <div className={styles.featureCard} onClick={() => handleFeatureClick('entire')}>
          <h3><FaGavel /> Entire Simulation</h3>
          <p>Upload a case file and let our AI generate a complete courtroom simulation.</p>
        </div>

        <div className={styles.featureCard} onClick={() => handleFeatureClick('custom')}>
          <h3><FaRobot /> Custom Simulation</h3>
          <p>Upload a case file and engage in a courtroom discussion with the AI.</p>
        </div>
      </section>

      {mode && (
          <section className={styles.simulationSection} ref={simRef}>
            <div className={styles.courtroomLayout}>
              {/* Roles Layout */}
              <div className={styles.courtroomRole}>
                <img src="https://img.icons8.com/external-flat-juicy-fish/60/000000/external-judge-professions-flat-flat-juicy-fish.png" alt="Judge" />
                <h3>Judge</h3><p>Neutral Authority</p>
              </div>
              <div className={styles.courtroomRole}>
                <img src="https://img.icons8.com/color/60/000000/lawyer.png" alt="Plaintiff" />
                <h3>Plaintiff</h3><p>You</p>
              </div>
              <div className={styles.courtroomRole}>
                <img src="https://img.icons8.com/color/60/000000/businessman.png" alt="Defendant" />
                <h3>Defendant</h3><p>Rival</p>
              </div>
              <div className={styles.courtroomRole}>
                <img src="https://img.icons8.com/external-flat-juicy-fish/60/000000/external-witness-professions-flat-flat-juicy-fish.png" alt="Witness" />
                <h3>Witness</h3><p>Ready</p>
              </div>
            </div>

            {/* Dialogue Box */}
            <div className={styles.dialogueBox}>
              {mode === "entire" ? (
                <>
                  <p><strong>Court:</strong> The simulation begins. Your move, counselor.</p>
                  {stages.map((stage, i) => (
                      <p key={i}>
                        <strong>
                          {stage.speaker}
                          {stage.designation ? ` (${stage.designation})` : ''}
                          :
                        </strong> {stage.speech}
                      </p>
                    ))}
                  <p><strong>Court:</strong> Simulation complete. Justice has been served!</p>
                </>
              ) : (
                <>
                  {dialogue.map((line, i) => (
                    <p key={i}>
                      <strong>
                        {line.speaker}
                        {line.designation ? ` (${line.designation})` : ''}
                        :
                      </strong> {line.text}
                    </p>
                  ))}
                </>
              )}
            </div>

            {/* User input only for Custom mode */}
            {mode === "custom" && stageIndex < stages.length && (
              <div className={styles.userInput}>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  rows="4"
                  placeholder={stages[stageIndex].prompt}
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
