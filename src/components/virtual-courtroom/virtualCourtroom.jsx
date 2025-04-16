import React, { useRef, useState } from 'react';
import styles from './virtualCourtroom.module.css';
import { FaFileAlt, FaSearch, FaBalanceScale, FaRobot, FaGavel } from "react-icons/fa";

const stages = [
  {
    prompt: "Make your opening statement as the plaintiff's attorney.",
    response: "Defense: 'The plaintiff failed to meet contract conditions.'"
  },
  {
    prompt: "Present evidence from the contract.",
    response: "Judge: 'Evidence accepted. Proceed to witness questioning.'"
  },
  {
    prompt: "Ask a question to the witness about the contract breach.",
    response: "Witness: 'The defendant did not deliver the agreed services, causing a $50,000 loss.'"
  },
  {
    prompt: "Make your closing argument.",
    response: "Judge: 'After review, the court rules for the plaintiff. $50,000 awarded.'"
  }
];

const VirtualCourtroom = () => {
  const simRef = useRef(null);
  const [mode, setMode] = useState(null); // 'entire' | 'custom'
  const [stageIndex, setStageIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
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
      ...currentStage.response.split(': ').map((text, idx) => ({
        speaker: idx === 0 ? text : undefined,
        text: idx === 1 ? text : undefined
      })).filter(d => d.text)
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
                    <React.Fragment key={i}>
                      <p><strong>You:</strong> {stage.prompt}</p>
                      {stage.response.split(': ').map((text, idx) => (
                        idx === 0
                          ? <p key={`res-${i}-${idx}`}><strong>{text}:</strong> </p>
                          : <p key={`res-${i}-${idx}`}>{text}</p>
                      ))}
                    </React.Fragment>
                  ))}
                  <p><strong>Court:</strong> Simulation complete. Justice has been served!</p>
                </>
              ) : (
                <>
                  {dialogue.map((line, i) => (
                    <p key={i}><strong>{line.speaker}:</strong> {line.text}</p>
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
