import { useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

const QUICK_QUERIES = [
  "Suggest careers for high salary",
  "I like coding but not math",
  "Show beginner-friendly courses",
  "I want AI and machine learning",
];

export default function Chat() {
  const { user } = useAuth();
  const userId = user?.userId;

  const [messages, setMessages] = useState(() => [
    {
      role: "assistant",
      text: "Hi! I can help you choose careers and courses. Try: “Show beginner-friendly courses” or “I like coding but not math”.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const [recommendations, setRecommendations] = useState([]);

  const suggestions = useMemo(() => QUICK_QUERIES, []);

  const sendMessage = async (text) => {
    const trimmed = String(text || "").trim();
    if (!trimmed) return;

    setError(null);
    setSending(true);
    setInput("");

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    try {
      const res = await api.post("/chat", { message: trimmed });
      const assistantText = res.data.responseText || "Done.";
      setMessages((prev) => [...prev, { role: "assistant", text: assistantText }]);
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      setError(err?.response?.data?.error || "Chat failed");
      // eslint-disable-next-line no-alert
      alert(err?.response?.data?.error || "Chat failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      <h2>AI Chat Advisor</h2>
      <p className="muted">Rule-based + contextual logic reads your profile and dynamically updates recommendations.</p>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <div className="chat-grid">
        <div className="chat-panel">
          <div className="chat-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={m.role === "user" ? "chat-msg user" : "chat-msg assistant"}>
                {m.text}
              </div>
            ))}
          </div>

          <div className="chat-suggestions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="chip-btn"
                onClick={() => sendMessage(s)}
                disabled={sending}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="chat-input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about careers/courses... (e.g., “not math”, “beginner-friendly”)"
              disabled={sending}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage(input);
              }}
            />
            <button className="ed-btn ed-btn-primary" onClick={() => sendMessage(input)} disabled={sending}>
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
          <div className="muted small">
            Current user: {userId} (used to personalize recommendations)
          </div>
        </div>

        <div className="chat-recs">
          <div className="section-title">Updated Recommendations</div>
          {recommendations.length ? (
            <div className="cards-grid">
              {recommendations.slice(0, 5).map((course) => (
                <CourseCard key={course.courseId} course={course} />
              ))}
            </div>
          ) : (
            <div className="muted">Send a message to see tailored course recommendations.</div>
          )}
        </div>
      </div>
    </div>
  );
}

