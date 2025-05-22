import styles from "./documentAssistant.module.css";
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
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
  const [sessionId, setSessionId] = useState(null);
  const [showFAQs, setShowFAQs] = useState(true);
  const [animateOut, setAnimateOut] = useState(false);
  const [faqClicked, setFaqClicked] = useState(false);
  const [FAQS, setFAQS] = useState({ document: [] });
  const chatBoxRef = useRef(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length) {
      const uploadedFile = acceptedFiles[0];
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
    }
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
      setShowFAQs(true);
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
      setShowFAQs(true);
      setAnimateOut(false);
      setFaqClicked(false);
    }, 500);
  };

  const handleActionClick = (action) => {
    setInput(`Perform ${action} on the document`);
    sendMessage();
  };

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Document Assistant</h1>
        <p className={styles.subtitle}>Upload documents and leverage AI to analyze and interact with your content</p>
      </div>
      <div className={styles.main}>
        {/* Left Sidebar: FAQs */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}>FAQs</h2>
            <button
              className={styles.toggleButton}
              onClick={() => setShowFAQs(!showFAQs)}
              aria-label={showFAQs ? "Hide FAQs" : "Show FAQs"}
            >
              {showFAQs ? "Hide" : "Show"}
            </button>
          </div>
          {showFAQs && (
            <div className={`${styles.faqList} ${animateOut ? styles.suckOut : ''}`}>
              {FAQS.document.length > 0 ? (
                <ul>
                  {FAQS.document.map((question, index) => (
                    <li
                      key={index}
                      className={styles.faqItem}
                      onClick={() => handleFAQClick(question)}
                    >
                      {question}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.faqPlaceholder}>Upload a document to see FAQs</p>
              )}
            </div>
          )}
        </div>
        {/* Main Content: Dropzone and Chat */}
        <div className={styles.content}>
          <div
            {...getRootProps()}
            className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''}`}
          >
            <input {...getInputProps()} />
            <UploadCloud className={styles.uploadIcon} />
            <p className={styles.dropzoneText}>
              Drag & drop a document or click to upload (PDF, DOC, DOCX)
            </p>
            {file && <p className={styles.fileName}>{file.name}</p>}
          </div>
          <div className={styles.chatHeader}>
            <h2 className={styles.chatTitle}>Chat</h2>
            <button
              className={styles.clearButton}
              onClick={clearHistory}
              aria-label="Clear history"
            >
              <FaRegTrashAlt /> Clear
            </button>
          </div>
          <div ref={chatBoxRef} className={styles.chatBox}>
            {fileLoading && (
              <div className={styles.loader}>
                <span className={styles.dot}></span>
                <span className={styles.dot}></span>
                <span className={styles.dot}></span>
              </div>
            )}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`${styles.message} ${
                  msg.type === 'user' ? styles.userMessage : styles.botMessage
                }`}
              >
                {msg.type === 'bot' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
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
          <div className={styles.inputWrapper}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your question..."
              disabled={loading || fileLoading}
              className={styles.input}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !file || fileLoading}
              className={styles.sendButton}
            >
              Send
            </button>
          </div>
        </div>
        {/* Right Sidebar: Action Buttons */}
        <div className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>Actions</h2>
          <div className={styles.actionButtons}>
            {['Summary', 'Intent', 'Legal Analysis', 'Cross Examination'].map((action) => (
              <button
                key={action}
                onClick={() => handleActionClick(action)}
                disabled={!file || fileLoading}
                className={styles.actionButton}
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentAssistantPage;