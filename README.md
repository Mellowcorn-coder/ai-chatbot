# ⚡ AI Chat App — Powered by Groq + LLaMA 3.1

A lightweight, fully local AI chat app. No frameworks, no bloat — just Node.js, Express, and the Groq API.

---

## 📁 Folder Structure

```
ai-chat-app/
├── public/
│   └── index.html      ← Frontend (single HTML file, all CSS+JS included)
├── server.js           ← Backend (Express + Groq API integration)
├── package.json        ← Dependencies
├── .env                ← Your secret API key (NOT committed to git)
├── .env.example        ← Template for .env
└── .gitignore
```

---

## 🔑 Step 1 — Get a Free Groq API Key

1. Go to **https://console.groq.com/keys**
2. Sign up for a free account
3. Click **"Create API Key"**
4. Copy the key — you'll need it in the next step

Groq's free tier is generous and **does not require a credit card**.

---

## 🚀 Step 2 — Setup & Run

```bash
# 1. Enter the project folder
cd ai-chat-app

# 2. Install dependencies (only express + dotenv)
npm install

# 3. Create your .env file from the template
cp .env.example .env

# 4. Open .env and paste your Groq API key
#    GROQ_API_KEY=gsk_...your_key_here...

# 5. Start the server
npm start
```

Then open your browser at: **http://localhost:3000**

---

## 🔄 How It Works (Request Flow)

```
[Browser]
   │
   │  POST /api/chat
   │  { message: "Hello!", history: [...] }
   │
   ▼
[server.js — Express]
   │  • Validates the input
   │  • Reads GROQ_API_KEY from .env (never sent to browser)
   │  • Builds the message array (system prompt + history + new message)
   │
   │  POST https://api.groq.com/openai/v1/chat/completions
   │  Authorization: Bearer <GROQ_API_KEY>
   │
   ▼
[Groq API — LLaMA 3.1 8B]
   │  Returns: { choices: [{ message: { content: "..." } }] }
   │
   ▼
[server.js]
   │  Extracts reply, validates it, sends back to browser
   │  { reply: "Hello! How can I help?" }
   │
   ▼
[Browser]
   Appends the AI message to the chat UI
```

The **API key never leaves the server**. The frontend only ever talks to your own `/api/chat` endpoint.

---

## ⚙️ Configuration

| Variable      | Required | Description                        |
|---------------|----------|------------------------------------|
| `GROQ_API_KEY`| ✅ Yes   | Your Groq API key                  |
| `PORT`        | ❌ No    | Server port (default: 3000)        |

---

## 🛠 Development Mode (auto-restart on file change)

Requires Node.js 18+:

```bash
npm run dev
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot find module 'dotenv'` | Run `npm install` |
| `401 Unauthorized` | Check `GROQ_API_KEY` in your `.env` |
| `429 Rate limit` | Wait a few seconds and retry |
| Port already in use | Change `PORT=3001` in `.env` |
