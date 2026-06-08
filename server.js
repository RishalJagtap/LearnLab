import express from "express"
import cors from "cors"
import Anthropic from "@anthropic-ai/sdk"
import dotenv from "dotenv"

dotenv.config()

const app = express()
const client = new Anthropic({ apiKey: process.env.VITE_ANTHROPIC_API_KEY })

app.use(cors())
app.use(express.json())

app.post("/api/lesson", async (req, res) => {
  const { topic } = req.body

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a friendly, clear teacher. Explain the following topic to a curious beginner in a structured way. Use simple language, a brief intro, 3-4 key points, and a fun analogy. Topic: ${topic}`
        }
      ]
    })

    const lesson = message.content[0].type === "text" ? message.content[0].text : ""
    res.json({ lesson })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to generate lesson" })
  }
})

app.post("/api/quiz", async (req, res) => {
  const { lesson } = req.body

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `Based on this lesson, generate 3 multiple choice questions to test understanding. Format your response as JSON only, no extra text, like this:
          [
            {
              "question": "Question text here?",
              "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
              "answer": "A) option1"
            }
          ]

          Lesson content:
          ${lesson}`
        }
      ]
    })

    const text = message.content[0].type === "text" ? message.content[0].text : "[]"
    const clean = text.replace(/```[\w]*\n?/g, "").replace(/```/g, "").trim()
    const questions = JSON.parse(clean)
    res.json({ questions })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to generate quiz" })
  }
})

app.post("/api/explain", async (req, res) => {
  const { question, answer, lesson, selected } = req.body

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 256,
      messages: [
        {
          role: "user",
          content: `A student just completed a quiz on this lesson:

          "${lesson}"

          The question was: "${question}"
          The correct answer is: "${answer}"
          The student answered: "${selected}"
          The student was: ${selected === answer ? "CORRECT" : "INCORRECT"}

          In 2-3 sentences, explain why the correct answer is right, referencing the lesson content directly.

          Rules:
          - Do NOT start with "Great Question!" or any greeting
          - Do NOT restate or mention the correct answer option in your explanation — it is already displayed above
          - No markdown headers or hashtags
          - If the student was INCORRECT, acknowledge they got it wrong encouragingly
          - If the student was CORRECT, briefly praise them
          - Keep it concise and friendly`
        }
      ]
    })

    const explanation = message.content[0].type === "text" ? message.content[0].text : ""
    res.json({ explanation })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to generate explanation" })
  }
})

app.post("/api/deeper", async (req, res) => {
  const { question, lesson } = req.body

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `You are a friendly tutor. A student just read this lesson:

          "${lesson}"

          They now have a follow-up question: "${question}"

          Answer their question in a clear, conversational way. Reference the lesson where relevant but feel free to go beyond it. Keep it concise — 2-4 sentences unless the question requires more detail.

          Rules:
          - Do NOT start with "Great question!" or any similar greeting
          - Do NOT end with follow-up questions like "Does that help?" or "Do you have more questions?"
          - No markdown headers or hashtags
          - Be warm and conversational but get straight to the answer`
        }
      ]
    })

    const answer = message.content[0].type === "text" ? message.content[0].text : ""
    res.json({ answer })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to generate answer" })
  }
})

app.post("/api/hint", async (req, res) => {
  const { question, lesson } = req.body

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 128,
      messages: [
        {
          role: "user",
          content: `A student is struggling with this quiz question:

"${question}"

The lesson content is:
"${lesson}"

Give a very subtle hint — just a gentle nudge in the right direction. Do NOT reveal the answer or mention any specific answer option. One sentence only. No greetings, no markdown.`
        }
      ]
    })

    const hint = message.content[0].type === "text" ? message.content[0].text : ""
    res.json({ hint })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to generate hint" })
  }
})

app.listen(3001, () => {
  console.log("LearnLab server running on http://localhost:3001")
})