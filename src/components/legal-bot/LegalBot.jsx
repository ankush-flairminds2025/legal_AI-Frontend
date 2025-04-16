import styles from "./LegalBot.module.css";
import axios from "axios";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { FaRegTrashAlt } from "react-icons/fa";


const LegalBotPage = () => {
    const [messages, setMessages] = useState([
        { text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }
    ]);
    const [input, setInput] = useState("");
    const [qaType, setQaType] = useState("general");
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null); 
    const [flag, setFlag] = useState(false);
    const chatBoxRef = useRef(null);
    const [sessionId,setSessionId] = useState(null)

    const handleFileChange = (event) => {
        setFile(event.target.files[0]); 
    };

    const sendMessage = async () => {
        if (input.trim() === "") return;
        
        if (qaType === "document" && !file) {
            setMessages([...messages, { text: "Please upload a file to start Document-Based QA.", type: "bot" }]);
            return;
        }
        const newMessages = [...messages, { text: input, type: "user" }];
        setMessages(newMessages);
        setInput("");
        setLoading(true); 

        const formData = new FormData();
        formData.append("question", input);
        formData.append("with_file", flag);
        if (sessionId){
            formData.append("session_id",sessionId)
        }
        
        if (file) {
            formData.append("file", file);
        }

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/legal-bot/legal_bot", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            const botResponse = response.data.answer || "Sorry, I couldn't understand your question.";
            setSessionId(response.data.session_id)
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
            return;
        }
    
        const confirmChange = window.confirm("Changing type will remove all history. Do you want to proceed?");
        if (!confirmChange) return;
    
        if (sessionId) {
            try {
                await clearHistory();
            } catch (error) {
                console.error("Error clearing history on type switch:", error);
                alert("Could not clear previous session. Proceeding anyway.");
            }
        }
    
        // Clear frontend state
        setMessages([
            { text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }
        ]);
        setQaType(type);
        setFlag(type === "document");
        setFile(null);
        setSessionId(null);
        setInput("");
    };

    const clearHistory = async () => {
        if (!sessionId) return;

        try {
            await axios.delete("http://127.0.0.1:8000/api/clear-history/legal_bot/clear_history", {
                data: {
                    session_id: sessionId,
                    with_file: flag,
                },
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setMessages([{ text: "Hello! I am your legal assistant. How can I help you?", type: "bot" }]);
            setFile(null);
            setSessionId(null);
            setInput("");
        } catch (error) {
            console.error("Error clearing history:", error);
            alert("Could not clear history. Please try again.");
        }
    }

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
                    <input 
                        type="radio" 
                        id="general" 
                        name="qaType" 
                        value="general" 
                        checked={qaType === "general"}
                        onChange={() => changeType("general")} 
                    />
                    <label htmlFor="general">General QA</label>

                    <input 
                        type="radio" 
                        id="document" 
                        name="qaType" 
                        value="document" 
                        checked={qaType === "document"}
                        onChange={() => changeType("document")} 
                    />
                    <label htmlFor="document">Document-Based QA</label>
                </div>
                    <div className={styles.actions}>
                        <button 
                            className={styles.clearButton}
                             
                            onClick={clearHistory}
                        ><FaRegTrashAlt />                             
                        </button>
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

                <form className={styles.chatInput}>
                    {qaType === "document" && (
                        <button 
                            type="button"
                            className={styles.uploadButton} 
                            onClick={() => document.getElementById("hiddenFileInput").click()}
                        >
                            +
                        </button>
                    )}

                    <input
                        type="file"
                        id="hiddenFileInput"
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                        onDoubleClick={handleFileChange} 
                    />

                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your legal question..."
                        disabled={loading}
                    />
                    <button 
                        onClick={(e) => {
                            e.preventDefault();
                            sendMessage();
                        }} 
                        disabled={loading || (qaType === "document" && !file)}
                    >
                        Send
                </button>
                </form>
                {file && <div className={styles.fileName}>{file.name}</div>}
            </div>
        </div>
    );
};

export default LegalBotPage;