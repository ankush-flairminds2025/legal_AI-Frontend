import styles from "./LegalBot.module.css";
import axios from "axios";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

const LegalBotPage = () => {
    const [messages, setMessages] = useState([
        { text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [qaType, setQaType] = useState("general");
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null); // State to store the selected file
    const [flag, setFlag] = useState(false);
    const chatBoxRef = useRef(null); // Ref for the chat box

    const handleFileChange = (event) => {
        setFile(event.target.files[0]); // Store the selected file
    };

    const sendMessage = async () => {
        if (input.trim() === "") return;

        const newMessages = [...messages, { text: input, type: "user" }];
        setMessages(newMessages);
        setInput("");
        setLoading(true); 

        const formData = new FormData();
        formData.append("question", input);
        formData.append("flag", flag);
        if (file) {
            formData.append("file", file); // Include the file if available
        }

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/legal-bot/legal_bot", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            const botResponse = response.data.answer || "Sorry, I couldn't understand your question.";

            setMessages([...newMessages, { text: botResponse, type: "bot" }]);
        } catch (error) {
            console.error("Error fetching response:", error);
            setMessages([...newMessages, { text: "Error retrieving response. Please try again.", type: "bot" }]);
        } finally {
            setLoading(false);
        }
    };

    const changeType = async (type) => {
        if (loading) {
            alert("You have to wait for the answer to arrive before switching types");
        } else {
            const confirmChange = window.confirm("Changing type will remove all history. Do you want to proceed?");
            if (confirmChange) {
                setMessages([
                    { text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }
                ]);
                if (type === "general") {
                    setFlag(false);
                } else {
                    setFlag(true);
                }
                setQaType(type);
                setFile(null); // Reset file on type change
            }
        }
    };

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [messages]);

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
                            onChange={() => changeType("general")} 
                        /> 
                        General QA
                    </label>
                    <label>
                        <input 
                            type="radio" 
                            name="qaType" 
                            value="document" 
                            checked={qaType === "document"}
                            onChange={() => changeType("document")} 
                        /> 
                        Document-Based QA
                    </label>
                </div>

                <div className={styles.chatBox} ref={chatBoxRef}>
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`${styles.message} ${
                                msg.type === "user" ? styles.userMessage : styles.botMessage
                            }`}
                        >
                            {msg.type === "bot" ? (
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                            ) : (
                                msg.text
                            )}
                        </div>
                    ))}

                    {loading && (
                        <div className={styles.loader}>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                        </div>
                    )}
                </div>

                {qaType !== 'general' && (
                    <div className={styles.fileUpload}>
                        <label htmlFor="fileInput">📁 Upload Legal Document (Optional)</label>
                        <input 
                            type="file" 
                            id="fileInput" 
                            onChange={handleFileChange}
                        />
                        {file && <p>{file.name}</p>}
                    </div>
                )}

                <div className={styles.chatInput}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your legal question..."
                        disabled={loading}
                    />
                    <button onClick={sendMessage} disabled={loading}>
                        {loading ? "Loading..." : "Send"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LegalBotPage;