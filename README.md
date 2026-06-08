# 🧠 LearnLab

> *AI that helps you understand topics that interest you — in a fun, easy way — then lets you quiz yourself to reinforce what you learned.*

LearnLab is a full-stack AI-powered learning tool built with React, TypeScript, and the Anthropic Claude API. Type any topic, get a clear structured lesson, test your understanding with an interactive quiz, and dive deeper with a conversational AI tutor.

---

## 💡 The Philosophy

LearnLab was built around a simple belief: **AI should make people more capable, not more dependent.**

Instead of just giving users answers, LearnLab acts as a teaching partner — it explains, it challenges, it hints, and it encourages. The goal is always to leave the user understanding something better than before, not just having received information.

This philosophy shaped every feature decision:
- The **hint system** nudges rather than reveals — because struggling a little is how learning happens
- The **quiz explanations** reference the lesson directly — because context matters more than just "correct/incorrect"
- The **Go Deeper** mode stays conversational — because curiosity doesn't follow a script

---

## ✨ Features

### 📖 Explain Mode
Type any topic and Claude generates a structured, beginner-friendly lesson with a quick intro, key points, and a fun analogy. Rendered in clean markdown so it's easy to read.

### 🧠 Quiz Mode
After reading the lesson, test your understanding with 3 AI-generated multiple choice questions. Each question includes:
- **Blue highlight** on your selected answer before submission
- **Green/red feedback** after submission showing correct and incorrect answers
- **"Your answer"** label so you always know what you picked
- **Correct answer badge** with a context-aware explanation that knows whether you got it right or wrong
- **💡 Hint tooltip** — click to get a subtle nudge in the right direction without giving the answer away
- **🔄 New Quiz** button to generate a fresh set of questions on the same topic

### 🔍 Go Deeper Mode
Ask any follow-up question about the lesson and get a focused, conversational answer from Claude. Ask as many questions as you want — it remembers the lesson context throughout.

---

## 🏗️ Technical Architecture

### Why Two Servers?

LearnLab runs two separate servers in development:

| Server | Port | Purpose |
|--------|------|---------|
| Vite (React frontend) | 5173 | Serves the UI, handles hot reloading |
| Express (Node backend) | 3001 | Makes API calls to Anthropic securely |

The backend exists for one critical reason: **API key security**. Calling the Anthropic API directly from the browser would expose the API key to anyone who opened DevTools. The Express server keeps the key server-side and acts as a secure middleman.

Think of it like a newspaper vs. live TV — Vite updates instantly on every save, while the Node server needs to be "reprinted" for changes to take effect (handled automatically by nodemon in development).

### Tech Stack

**Frontend**
- React 19 + TypeScript — component state, type safety, and hooks
- Vite — fast dev server with hot module replacement
- react-markdown — renders Claude's markdown responses beautifully

**Backend**
- Express — lightweight Node.js server
- Anthropic SDK — Claude Haiku for fast, cost-efficient AI responses
- nodemon — auto-restarts the server on file changes
- dotenv — secure environment variable management
- cors — allows the frontend to talk to the backend

---

## 🧠 The Thought Process

This project was built as a learning experience in React and TypeScript — and that shaped how it was designed and built.

### Feature decisions

**Why a hint system instead of just showing the answer?**
Hints that nudge rather than reveal respect the learner's intelligence. Getting an answer handed to you doesn't build understanding — struggling toward it does. The tooltip appears on click (not hover) so it's intentional, not accidental.

**Why include explanations after each quiz question?**
"Right" or "wrong" without context is useless for learning. Every explanation references the lesson directly and acknowledges whether the user got it correct — so the feedback feels personal, not generic.

**Why Go Deeper as a conversational mode?**
Curiosity is non-linear. After reading a lesson, the next question is always something the lesson didn't cover. Go Deeper lets users follow their own thread of curiosity with the lesson as context.

### What I learned building this

- **How React and TypeScript work together** — components, hooks, typed state, and how state changes drive UI changes
- **How to build a full-stack AI product** — from prompt engineering to secure API handling to frontend rendering
- **How to think about UX and learning design** — every feature was evaluated not just by whether it worked, but whether it actually helped someone learn better
- **Human-AI collaboration in practice** — this project was built using Claude as a pair programmer, which itself demonstrated the core mission of LearnLab: AI as a capability builder

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- An Anthropic API key ([get one here](https://console.anthropic.com))

### Installation

```bash
# Clone the repo
git clone https://github.com/RishalJagtap/LearnLab.git
cd LearnLab

# Install dependencies
npm install

# Set up your API key
cp .env.example .env
# Add your Anthropic API key to .env
```

### Running Locally

You'll need two terminal windows:

```bash
# Terminal 1 — Frontend
npm run dev

# Terminal 2 — Backend
npm run server
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔮 What's Next

- **User accounts** — save lessons and quiz scores across sessions
- **Progress tracking** — see which topics you've mastered
- **Spaced repetition** — resurface topics at the right time for long-term retention
- **Difficulty levels** — adjust lesson depth and quiz complexity
- **Mobile app** — learn on the go

---

## 🤝 Built With

LearnLab was built as a portfolio project to explore React, TypeScript, and AI-native product development. It was developed using Claude as a pair programming partner — which felt fitting, given that the whole project is about AI helping humans learn.

---

*Made with curiosity and Claude* 🧠
