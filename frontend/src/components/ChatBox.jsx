import { useState } from "react";
import api from "../services/api";

export default function ChatBox() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const askQuestion = async () => {
    if (!question.trim()) return;

    setLoading(true);

    try {
      const response = await api.post("/chat", {
        question,
      });

      setAnswer(response.data.answer);
      setSources(response.data.sources);
    } catch (error) {
      console.error(error);
      setAnswer("Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-xl mt-8">
      <h2 className="text-2xl font-bold mb-4">Ask AI</h2>

      <textarea
        rows="3"
        className="w-full border rounded-lg p-3"
        placeholder="Ask anything from the uploaded document..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button
        onClick={askQuestion}
        className="bg-green-600 text-white px-5 py-2 rounded-lg mt-4 hover:bg-green-700"
      >
        Ask AI
      </button>

      {loading && <p className="mt-4">Thinking...</p>}

      {answer && (
        <div className="mt-6">
          <h3 className="font-bold text-lg">AI Answer</h3>

          <p className="mt-2">{answer}</p>

          <h3 className="font-bold mt-6">Sources</h3>

          <ul className="list-disc ml-5">
            {sources.map((source, index) => (
              <li key={index}>
                📄 {source.source} (Page {source.page})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
