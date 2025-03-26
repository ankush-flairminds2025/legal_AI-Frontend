import styles from "./LegalBot.module.css";
import axios from "axios";
import { useState } from "react";

const LegalBotPage = () => {
    const [messages, setMessages] = useState([
        { text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [qaType, setQaType] = useState("general");

    const sendMessage = () => {
        if (input.trim() === "") return;

        const newMessages = [...messages, { text: input, type: "user" }];
        setMessages(newMessages);
        setInput("");

        setTimeout(() => {
            const botResponse = "🔹 This is a sample legal answer.";
            setMessages([...newMessages, { text: botResponse, type: "bot" }]);
        }, 1000);
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Legal AI Assistant</h1>
            <div className={styles.card}>
            <div className={styles.toggleOptions}>
                <label>
                    <input 
                        type="radio" 
                        name="qaType" 
                        value="general" 
                        checked={qaType === "general"}
                        onChange={() => setQaType("general")} 
                    /> 
                    General QA
                </label>
                <label>
                    <input 
                        type="radio" 
                        name="qaType" 
                        value="document" 
                        checked={qaType === "document"}
                        onChange={() => setQaType("document")} 
                    /> 
                    Document-Based QA
                </label>
            </div>

            <div className={styles.chatBox}>
                {messages.map((msg, index) => (
                    <div key={index} className={styles.messages}>
                        {msg.text}
                    </div>
                ))}
            </div>

            {qaType !== 'general'  && <div className={styles.fileUpload}>
                <label htmlFor="fileInput">📁 Upload Legal Document (Optional)</label>
                <input type="file" id="fileInput" />
            </div>}

            <div className={styles.chatInput}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask your legal question..."
                />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
        </div>
    );
};


export default LegalBotPage;