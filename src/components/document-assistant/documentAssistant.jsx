import styles from "./documentAssistant.module.css";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { useState, useRef, useEffect ,useCallback} from "react";
import ReactMarkdown from "react-markdown";
import { FaRegTrashAlt } from "react-icons/fa";
import { clearHistoryAPI, legalBot, suggestions } from "../../services/api";


const DocumentAssistantPage = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [fileLoading, setFileLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [flag, setFlag] = useState(false);
    const chatBoxRef = useRef(null);
    const [sessionId, setSessionId] = useState(null);
    const [showFAQs, setShowFAQs] = useState(true);
    const [animateOut, setAnimateOut] = useState(false);
    const [faqClicked, setFaqClicked] = useState(false);
    const [FAQS, setFAQS] = useState({ document: [] });

    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length) setFile(acceptedFiles[0]);
      }, []);
    
      const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
          "application/pdf": [".pdf"],
          "application/msword": [".doc"],
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        },
        multiple: false,
      });

    const handleFileChange = async (event) => {
        const uploadedFile = event.target.files[0];
        if (!uploadedFile) return;

        setFile(uploadedFile);
        setFileLoading(true);

        try {
            const response = await suggestions(uploadedFile);
            setFAQS({ document: response.data.faqs || [] });
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            alert("Failed to fetch document FAQs.");
        } finally {
            setFileLoading(false);
        }
    };

    const sendMessage = async () => {
        if (input.trim() === "") return;

        if (!file) {
            setMessages([...messages, { text: "Please upload a file to start Document-Based QA.", type: "bot" }]);
            return;
        }
        const newMessages = [...messages, { text: input, type: "user" }];
        setMessages(newMessages);
        setInput("");
        setLoading(true);
        setFaqClicked(false);
        setShowFAQs(false);

        try {
            const response = await legalBot(input, flag, sessionId, file);
            const botResponse = response.data.answer || "Sorry, I couldn't understand your question.";
            setSessionId(response.data.session_id);
            setMessages([...newMessages, { text: botResponse, type: "bot" }]);
        } catch (error) {
            console.error("Error fetching response:", error);
            setMessages([...newMessages, { text: "Error retrieving response. Please try again.", type: "bot" }]);
        } finally {
            setLoading(false);
        }
    };

    const changeType = async (type) => {
        setShowFAQs(true);
        if (sessionId) {
            try {
                await clearHistory();
            } catch (error) {
                console.error("Error clearing history on type switch:", error);
                alert("Could not clear previous session. Proceeding anyway.");
            }
        }

        setMessages([]);
        setFlag(type === "document");
        setFAQS({ document: [] });
        setFile(null);
        setSessionId(null);
        setInput("");
        setFileLoading(false);
    };

    const clearHistory = async () => {
        if (!sessionId) return;

        try {
            await clearHistoryAPI(sessionId, flag);
            setMessages([]);
            setFile(null);
            setSessionId(null);
            setInput("");
            setFAQS({ document: [] });
            setFileLoading(false);
        } catch (error) {
            console.error("Error clearing history:", error);
            alert("Could not clear history. Please try again.");
        }
    };

    const handleFAQClick = (question) => {
        setInput(question);
        setFaqClicked(true);
        setAnimateOut(true);
        setTimeout(() => {
            if (faqClicked) {
                setShowFAQs(true);
            }
            setAnimateOut(false);
            setFaqClicked(false);
        }, 5000);
    };

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className={styles.page}>
            <section className={styles.hero}>
                <h1 className={styles.title}>Document Assistant</h1>
                <p className={styles.subtitle}>Upload documents and let the AI help you handle all types of documents</p>
            </section>
            
                <div className={styles.card}>
                    <div className={styles.uploadCard}>
                    <div
                        {...getRootProps()}
                        className={`${styles.dropzone} ${isDragActive ? styles.active : ""}`}
                    >
                        <input {...getInputProps()} />
                        <UploadCloud className={styles.icon} />
                        <p className={styles.dropText}>Drag & drop a document or click to upload. Please upload a PDF, TXT, MD, or HTML file.</p>
                        {file && <p className={styles.fileName}>{file.name}</p>}
                    </div>
                </div>
                <div className={styles.actions}>
                    <button className={styles.clearButton} onClick={clearHistory}>
                        <FaRegTrashAlt />
                    </button>
                </div>

                <div className={styles.chatBox} ref={chatBoxRef}>
                    {fileLoading && (
                        <div className={styles.loader}>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                            <span className={styles.dot}></span>
                        </div>
                    )}
                    {showFAQs && !fileLoading && (
                        <div className={`${styles.faqSection} ${animateOut ? styles.suckOut : ""}`}>
                            <h3>Frequently Asked Questions</h3>
                            <ul>
                                {(FAQS.document).map((question, index) => (
                                    <li key={index} onClick={() => handleFAQClick(question)}>
                                        {question}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`${styles.message} ${msg.type === "user" ? styles.userMessage : styles.botMessage}`}
                        >
                            {msg.type === "bot" ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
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

                <form
                    className={styles.chatInput}
                    onSubmit={(e) => {
                        e.preventDefault();
                        sendMessage();
                    }}
                >
                    {(
                        <button
                            type="button"
                            className={styles.uploadButton}
                            onClick={() => document.getElementById("hiddenFileInput").click()}
                            disabled={fileLoading}
                        >
                            +
                        </button>
                    )}
                    <input
                        type="file"
                        id="hiddenFileInput"
                        style={{ display: "none" }}
                        onChange={handleFileChange}
                    />
                    {!showFAQs && (
                        <button
                            className={styles.faqToggleBtn}
                            type="button"
                            onClick={() => {
                                setShowFAQs(true);
                                if (chatBoxRef.current) {
                                    try {
                                        chatBoxRef.current.scrollTop = 0;
                                    } catch (error) {
                                        console.error("Error scrolling chat box:", error);
                                    }
                                } else {
                                    console.warn("chatBoxRef.current is null or undefined");
                                }
                            }}
                        >
                            FAQs
                        </button>
                    )}
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your legal question..."
                        disabled={loading || fileLoading}
                    />
                    <button type="submit" disabled={loading || (!file) || fileLoading}>
                        Send
                    </button>
                </form>
                {file && !fileLoading && <div className={styles.fileName}>{file.name}</div>}
            </div>
        </div>
    );
};

export default DocumentAssistantPage;