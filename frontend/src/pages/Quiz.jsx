import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

const INTEREST_OPTIONS = [
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Statistics & Analytics",
  "Web Development",
  "Software Engineering",
  "Cyber Security",
  "Cloud Computing",
  "DevOps",
  "UI/UX Design",
  "Product Management",
  "Digital Marketing",
  "Communication & Public Speaking",
  "Business Strategy",
  "Ethics & Psychology",
];

const QUESTIONS = [
  { id: 1, text: "I enjoy logical reasoning and coding challenges.", dimension: "Programming" },
  { id: 2, text: "I like solving math and structured problem-solving questions.", dimension: "Math" },
  { id: 3, text: "I enjoy designing interfaces, visuals, and user experiences.", dimension: "Design" },
  { id: 4, text: "I feel confident explaining ideas to others.", dimension: "Communication" },
  { id: 5, text: "I enjoy planning, strategies, and business decision-making.", dimension: "Business" },
  { id: 6, text: "I like understanding human behavior, society, and motivations.", dimension: "Humanities" },
  { id: 7, text: "I enjoy working with data to find patterns and insights.", dimension: "Math" },
  { id: 8, text: "I prefer building real apps/features rather than only theory.", dimension: "Programming" },
  { id: 9, text: "I like iterating on designs using feedback and prototypes.", dimension: "Design" },
  { id: 10, text: "I enjoy writing, presenting, or persuading others.", dimension: "Communication" },
  { id: 11, text: "I enjoy learning how to market ideas and optimize growth.", dimension: "Business" },
  { id: 12, text: "Ethics and psychology topics matter to me when choosing a path.", dimension: "Humanities" },
];

const SCALE = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

export default function Quiz() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [stream, setStream] = useState("Science");
  const [careerGoals, setCareerGoals] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [interests, setInterests] = useState(["Artificial Intelligence", "Data Science"]);

  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(QUESTIONS.map((q) => [q.id, 3]))
  );

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const selectedSkills = useMemo(() => {
    return skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [skillsText]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      profile: {
        name: name || null,
        stream,
        interests,
        career_goals: careerGoals || null,
        skills: selectedSkills,
      },
      quiz: {
        answers: QUESTIONS.map((q) => ({
          questionId: q.id,
          dimension: q.dimension,
          value: answers[q.id],
        })),
      },
    };

    try {
      await api.post("/quiz/submit", payload);
      localStorage.setItem("eduNavigator_profile", JSON.stringify(payload.profile));
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.errors?.[0]?.msg || "Quiz submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h2>Aptitude & Interest Quiz</h2>
      <p className="muted">
        Answer honestly. EduNavigator uses your quiz results to build a profile vector for explainable hybrid recommendations.
      </p>

      {error ? <div className="alert alert-danger">{error}</div> : null}

      <form onSubmit={onSubmit} className="quiz-form">
        <div className="form-grid">
          <label className="field">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="Optional" />
          </label>

          <label className="field">
            Stream
            <select value={stream} onChange={(e) => setStream(e.target.value)}>
              <option>Science</option>
              <option>Commerce</option>
              <option>Arts</option>
            </select>
          </label>

          <label className="field form-span-2">
            Career goals
            <input
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              type="text"
              placeholder="Example: AI engineer / data analyst / UX designer"
            />
          </label>

          <label className="field form-span-2">
            Skills (comma separated)
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              type="text"
              placeholder="Example: Python, SQL, React, Figma"
            />
          </label>
        </div>

        <div className="section-title">Your interests</div>
        <div className="check-grid">
          {INTEREST_OPTIONS.map((opt) => {
            const checked = interests.includes(opt);
            return (
              <label key={opt} className={checked ? "check-chip checked" : "check-chip"}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    setInterests((prev) => {
                      if (e.target.checked) return [...prev, opt];
                      return prev.filter((x) => x !== opt);
                    });
                  }}
                />
                {opt}
              </label>
            );
          })}
        </div>

        <div className="section-title">Quiz questions</div>
        <div className="quiz-questions">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="quiz-q">
              <div className="quiz-q-title">
                {q.id}. {q.text} <span className="quiz-q-dim">({q.dimension})</span>
              </div>
              <div className="scale-grid">
                {SCALE.map((s) => (
                  <label key={s.value} className="scale-option">
                    <input
                      type="radio"
                      name={`q_${q.id}`}
                      checked={answers[q.id] === s.value}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: s.value }))}
                    />
                    <span>{s.label}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="quiz-actions">
          <button className="ed-btn ed-btn-primary" disabled={loading}>
            {loading ? "Submitting..." : "Submit & Get Recommendations"}
          </button>
        </div>
      </form>
    </div>
  );
}

