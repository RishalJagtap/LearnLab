import ReactMarkdown from "react-markdown"
import { useState } from "react"

function App() {
  const [topic, setTopic] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [lesson, setLesson] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [quiz, setQuiz] = useState<{ question: string, options: string[], answer: string }[]>([])
  const [quizMode, setQuizMode] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [explanations, setExplanations] = useState<string[]>([])
  const [deeperMode, setDeeperMode] = useState(false)
  const [deeperQuestion, setDeeperQuestion] = useState("")
  const [deeperAnswers, setDeeperAnswers] = useState<{question: string, answer: string}[]>([])
  const [deeperLoading, setDeeperLoading] = useState(false)
  const [hints, setHints] = useState<string[]>([])
  const [loadingHint, setLoadingHint] = useState<number | null>(null)
  const [visibleHint, setVisibleHint] = useState<number | null>(null)
  
  async function handleSubmit() {
    if (topic.trim() === "") return

    setSubmitted(true)
    setLoading(true)
    setError("")

    try {
      const response = await fetch("http://localhost:3001/api/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic })
      })

      const data = await response.json()

      if (data.lesson) {
        setLesson(data.lesson)
      } else {
        setError("Something went wrong. Please try again.")
      }
    } catch (err) {
      setError("Could not connect to server. Is it running?")
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setSubmitted(false)
    setTopic("")
    setLesson("")
    setError("")
  }
  async function handleQuiz() {
    setQuizMode(true)
    setQuizSubmitted(false)
    setSelected([])

    try {
      const response = await fetch("http://localhost:3001/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lesson })
      })

      const data = await response.json()
      if (data.questions) {
        setQuiz(data.questions)
      }
    } catch (err) {
      console.error("Quiz error:", err)
    }
  }

  async function handleSubmitQuiz() {
    setQuizSubmitted(true)
    setExplanations([])

    const results = await Promise.all(
      quiz.map(async (q) => {
        try {
          const response = await fetch("http://localhost:3001/api/explain", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              question: q.question, 
              answer: q.answer, 
              lesson,
              selected: selected[quiz.indexOf(q)]
            })
          })
          const data = await response.json()
          return data.explanation || ""
        } catch {
          return ""
        }
      })
    )

    setExplanations(results)
  }
  
  async function handleDeeper() {
    if (deeperQuestion.trim() === "") return
  
    setDeeperLoading(true)
    const currentQuestion = deeperQuestion
    setDeeperQuestion("")
  
    try {
      const response = await fetch("http://localhost:3001/api/deeper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentQuestion, lesson })
      })
  
      const data = await response.json()
      if (data.answer) {
        setDeeperAnswers(prev => [...prev, { question: currentQuestion, answer: data.answer }])
      }
    } catch (err) {
      console.error("Deeper error:", err)
    } finally {
      setDeeperLoading(false)
    }
  }

  async function handleHint(index: number) {
    if (hints[index]) return
    setLoadingHint(index)
  
    try {
      const response = await fetch("http://localhost:3001/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: quiz[index].question, lesson })
      })
  
      const data = await response.json()
      if (data.hint) {
        const newHints = [...hints]
        newHints[index] = data.hint
        setHints(newHints)
      }
    } catch (err) {
      console.error("Hint error:", err)
    } finally {
      setLoadingHint(null)
    }
  }

  return (
    <div style={{ maxWidth: "900px", margin: "60px auto", fontFamily: "sans-serif", padding: "0 40px" }}>
    <div style={{
      background: "linear-gradient(135deg, #534AB7 0%, #0F6E56 100%)",
      borderRadius: "16px",
      padding: "40px 48px",
      marginBottom: "40px",
      color: "white",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{
        position: "absolute",
        top: "-40px",
        right: "-40px",
        width: "200px",
        height: "200px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.05)"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-60px",
        left: "30%",
        width: "150px",
        height: "150px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.04)"
      }} />
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "12px" }}>
        <span style={{ fontSize: "2.8rem" }}>🧠</span>
        <h1 style={{
          fontSize: "2.8rem",
          fontWeight: "800",
          margin: 0,
          letterSpacing: "-0.5px",
          color: "white",
          textShadow: "0 2px 12px rgba(0,0,0,0.15)"
        }}>LearnLab</h1>
      </div>
      <p style={{
        fontSize: "1.1rem",
        margin: "0 0 24px 0",
        opacity: 0.85,
        maxWidth: "480px",
        lineHeight: "1.6"
      }}>
        Type any topic and AI will help you understand it — with lessons, quizzes, hints, and deep dives.
      </p>
      <div style={{ display: "flex", gap: "24px", fontSize: "0.9rem", opacity: 0.75 }}>
        <span>📖 AI Lessons</span>
        <span>🧠 Interactive Quizzes</span>
        <span>🔍 Go Deeper</span>
      </div>
    </div>

      {!submitted ? (
        <div>
          <input
            type="text"
            placeholder="e.g. How does the internet work?"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            style={{ width: "100%", padding: "12px", fontSize: "1rem", borderRadius: "8px", border: "1px solid var(--border)", boxSizing: "border-box", backgroundColor: "var(--input-bg)", color: "var(--text-primary)" }}
          />
          <button
            onClick={handleSubmit}
            style={{ marginTop: "12px", padding: "10px 24px", fontSize: "1rem", backgroundColor: "#534AB7", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
          >
            Start Learning →
          </button>
        </div>
      ) : (
        <div>
          <p style={{ color: "#534AB7", fontWeight: "bold", marginBottom: "16px" }}>Topic: {topic}</p>

          {loading && <p style={{ color: "var(--text-secondary)" }}>✨ Generating your lesson...</p>}

          {error && <p style={{ color: "red" }}>{error}</p>}

          {!quizMode ? (
            <>
              {lesson && (
                <div className="lesson-content" style={{ backgroundColor: "var(--card)", borderRadius: "8px", padding: "20px", lineHeight: "1.7", textAlign: "left" }}>
                  <ReactMarkdown>{lesson}</ReactMarkdown>
                </div>
              )}

              {lesson && (
                <>
                  <button
                    onClick={handleQuiz}
                    style={{ marginTop: "12px", padding: "10px 24px", fontSize: "1rem", backgroundColor: "#0F6E56", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
                  >
                    🧠 Quiz Me
                  </button>
                  <button
                    onClick={() => { setDeeperMode(true) }}
                    style={{ marginTop: "12px", marginLeft: "12px", padding: "10px 24px", fontSize: "1rem", backgroundColor: "#534AB7", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
                  >
                    🔍 Go Deeper
                  </button>
                </>
              )}

              <button
                onClick={handleReset}
                style={{ marginTop: "12px", marginLeft: "12px", color: "#534AB7", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
              >
                ← Choose a different topic
              </button>

              {deeperMode && (
                <div style={{ marginTop: "24px", borderTop: "1px solid #eee", paddingTop: "24px" }}>
                  <h3 style={{ color: "#534AB7", marginBottom: "16px" }}>🔍 Go Deeper</h3>

                  {deeperAnswers.map((item, i) => (
                    <div key={i} style={{ marginBottom: "16px" }}>
                      <p style={{ fontWeight: "bold", color: "var(--text-primary)", marginBottom: "6px" }}>
                        Q: {item.question}
                      </p>
                      <div style={{ backgroundColor: "var(--deeper-bg)", borderRadius: "8px", padding: "12px", borderLeft: "4px solid #534AB7", color: "var(--text-primary)", lineHeight: "1.6" }}>
                        {item.answer}
                      </div>
                    </div>
                  ))}

                  {deeperLoading && (
                    <p style={{ color: "var(--text-secondary)" }}>✨ Thinking...</p>
                  )}

                  <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
                    <input
                      type="text"
                      placeholder="Ask a follow-up question..."
                      value={deeperQuestion}
                      onChange={(e) => setDeeperQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleDeeper()}
                      style={{ flex: 1, padding: "10px", fontSize: "1rem", borderRadius: "8px", border: "1px solid var(--border)", backgroundColor: "var(--input-bg)", color: "var(--text-primary)" }}
                    />
                    <button
                      onClick={handleDeeper}
                      style={{ padding: "10px 20px", fontSize: "1rem", backgroundColor: "#534AB7", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
                    >
                      Ask →
                    </button>
                  </div>

                  <button
                    onClick={() => { setDeeperMode(false); setDeeperAnswers([]) }}
                    style={{ marginTop: "12px", color: "#534AB7", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
                  >
                    ← Back to lesson
                  </button>
                </div>
              )}
            </>
          ) : (
            <div>
              {quiz.length === 0 ? (
                <p style={{ color: "var(--text-secondary)" }}>✨ Generating quiz...</p>
              ) : (
                <>
                  {quiz.map((q, i) => (
                    <div key={i} style={{ marginBottom: "24px", backgroundColor: "var(--card)", borderRadius: "8px", padding: "20px", textAlign: "left" }}>
                      <p style={{ fontWeight: "bold", marginBottom: "12px" }}>{i + 1}. {q.question}</p>

                      {!quizSubmitted && (
                        <div style={{ position: "relative", display: "inline-block", marginBottom: "12px" }}>
                          <span
                            onClick={() => { handleHint(i); setVisibleHint(i) }}
                            style={{ fontSize: "0.85rem", color: "#534AB7", cursor: "pointer", borderBottom: "1px dashed #534AB7" }}
                          >
                            💡 Need a hint?
                          </span>
                          {visibleHint === i && (hints[i] || loadingHint === i) && (
                            <div style={{
                              position: "absolute",
                              top: "50%",
                              right: "110%",
                              transform: "translateY(-50%)",
                              background: "linear-gradient(135deg, #534AB7 0%, #0F6E56 100%)",
                              color: "white",
                              padding: "8px 12px",
                              borderRadius: "6px",
                              fontSize: "0.82rem",
                              width: "220px",
                              lineHeight: "1.5",
                              zIndex: 10,
                              boxShadow: "0 2px 8px rgba(83,74,183,0.3)"
                            }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                                <span>{loadingHint === i ? "✨ Thinking of a hint..." : hints[i]}</span>
                                <span
                                  onClick={() => setVisibleHint(null)}
                                  style={{ cursor: "pointer", fontSize: "14px", color: "#aaa", flexShrink: 0, lineHeight: 1 }}
                                >
                                  ✕
                                </span>
                              </div>
                              <div style={{
                                position: "absolute",
                                top: "50%",
                                left: "100%",
                                transform: "translateY(-50%)",
                                borderWidth: "6px",
                                borderStyle: "solid",
                                borderColor: "transparent transparent transparent #333"
                              }} />
                            </div>
                          )}
                        </div>
                      )}
                      {q.options.map((option, j) => {
                        const isSelected = selected[i] === option
                        const isCorrect = option === q.answer
                        const showResult = quizSubmitted

                        let bgColor = "var(--option-bg)"
                        let borderColor = "var(--border)"
                        if (!showResult && isSelected) { bgColor = "var(--hint-bg)"; borderColor = "#534AB7" }
                        if (showResult && isSelected && isCorrect) bgColor = "var(--correct)"
                        if (showResult && isSelected && !isCorrect) bgColor = "var(--incorrect)"
                        if (showResult && !isSelected && isCorrect) bgColor = "var(--correct)"

                        return (
                          <button
                            key={j}
                            onClick={() => {
                              if (!quizSubmitted) {
                                const newSelected = [...selected]
                                newSelected[i] = option
                                setSelected(newSelected)
                              }
                            }}
                            style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 14px", marginBottom: "8px", borderRadius: "6px", border: `1px solid ${borderColor}`, backgroundColor: bgColor, cursor: quizSubmitted ? "default" : "pointer" }}                          >
                            {option} {showResult && isSelected && "— Your answer"}
                          </button>
                        )
                      })}
                      {quizSubmitted && (
                        <div style={{ marginTop: "12px", padding: "12px", backgroundColor: "var(--hint-bg)", borderRadius: "6px", borderLeft: "4px solid #534AB7", textAlign: "left", fontSize: "0.9rem", color: "var(--text-primary)" }}>
                          {explanations[i] ? (
                            <>
                              <p style={{ margin: "0 0 8px 0" }}>
                                💡 <strong>Correct answer:</strong>{" "}
                                <span style={{ backgroundColor: "#534AB7", color: "white", padding: "2px 8px", borderRadius: "4px", fontWeight: "bold" }}>
                                  {q.answer}
                                </span>
                              </p>
                              <p style={{ margin: 0, color: "var(--text-primary)" }}>{explanations[i]}</p>
                            </>
                          ) : (
                            <p style={{ margin: 0, color: "var(--text-secondary)" }}>✨ Loading explanation...</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {!quizSubmitted ? (
                    <button
                      onClick={handleSubmitQuiz}
                      style={{ padding: "10px 24px", fontSize: "1rem", backgroundColor: "#534AB7", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
                    >
                      Submit Answers
                    </button>
                  ) : (
                    <p style={{ fontWeight: "bold", color: "#0F6E56" }}>
                      Score: {quiz.filter((q, i) => selected[i] === q.answer).length} / {quiz.length}
                    </p>
                  )}

                  <button
                    onClick={handleQuiz}
                    style={{ marginTop: "12px", marginLeft: "12px", padding: "10px 24px", fontSize: "1rem", backgroundColor: "#0F6E56", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
                  >
                    🔄 New Quiz
                  </button>
                  <button
                    onClick={() => { setQuizMode(false) }}
                    style={{ marginTop: "12px", marginLeft: "12px", color: "#534AB7", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
                  >
                    ← Back to lesson
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App