import { useState } from "react";
import api from "./services/api";
import "./App.css";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [uploadMessage, setUploadMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      setUploadMessage("Please select a PDF file.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setUploadMessage("");
    setAnswer("");
    setSources([]);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadMessage("Please choose a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setIsUploading(true);
      setUploadMessage("");

      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setUploadMessage(
        `${response.data.message}. ${response.data.chunks_created} chunks created.`
      );
    } catch (error) {
      console.error(error);

      setUploadMessage(
        error.response?.data?.detail ||
          "PDF upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) {
      setAnswer("Please enter a question.");
      return;
    }

    try {
      setIsAsking(true);
      setAnswer("");
      setSources([]);

      const response = await api.post("/chat", {
        question: question.trim(),
      });

      setAnswer(response.data.answer || "No answer was generated.");
      setSources(
        Array.isArray(response.data.sources) ? response.data.sources : []
      );
    } catch (error) {
      console.error(error);

      setAnswer(
        error.response?.data?.detail ||
          "Unable to generate an answer. Please try again."
      );
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <main className="app">
      <section className="page-container">
        <header className="hero-section">
          <div className="badge">AI DOCUMENT ASSISTANT</div>

          <h1>
            Ask questions about
            <span> your PDF</span>
          </h1>

          <p>
            Upload a document and receive clear, AI-generated answers based on
            its content.
          </p>
        </header>

        <section className="content-card">
          <div className="section-heading">
            <div className="section-number">1</div>

            <div>
              <h2>Upload your document</h2>
              <p>Select a PDF file to add it to the knowledge base.</p>
            </div>
          </div>

          <div className="upload-area">
            <label className="file-input-label" htmlFor="pdf-file">
              <span className="file-icon">📄</span>

              <span className="file-label-text">
                {selectedFile ? selectedFile.name : "Choose a PDF file"}
              </span>
            </label>

            <input
              id="pdf-file"
              className="file-input"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
            />

            <button
              className="primary-button upload-button"
              type="button"
              onClick={handleUpload}
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload PDF"}
            </button>

            {uploadMessage && (
              <p className="status-message">{uploadMessage}</p>
            )}
          </div>
        </section>

        <section className="content-card">
          <div className="section-heading">
            <div className="section-number">2</div>

            <div>
              <h2>Ask your question</h2>
              <p>Ask anything related to the PDF you uploaded.</p>
            </div>
          </div>

          <div className="question-area">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="For example: What are the main topics discussed in this document?"
              rows={5}
            />

            <button
              className="primary-button"
              type="button"
              onClick={handleAskQuestion}
              disabled={isAsking}
            >
              {isAsking ? "Generating answer..." : "Ask AI"}
            </button>
          </div>
        </section>

        <section className="response-card">
          <div className="response-header">
            <div>
              <span className="response-label">AI RESPONSE</span>
              <h2>Your answer</h2>
            </div>

            <div className="response-indicator">
              <span></span>
              Ready
            </div>
          </div>

          <div className="answer-container">
            {isAsking ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Reading the document and preparing your answer...</p>
              </div>
            ) : answer ? (
              <p className="answer-text">{answer}</p>
            ) : (
              <p className="empty-response">
                Your generated answer will appear here.
              </p>
            )}
          </div>

          {sources.length > 0 && (
            <div className="sources-section">
              <h3>Sources</h3>

              <div className="sources-list">
                {sources.map((source, index) => (
                  <div className="source-item" key={`${source.source}-${index}`}>
                    <span>📄</span>

                    <div>
                      <strong>{source.source || "Uploaded document"}</strong>
                      <p>
                        Page{" "}
                        {source.page !== null &&
                        source.page !== undefined
                          ? source.page + 1
                          : "unknown"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default App;