console.log("TEST KEY:", process.env.GROQ_API_KEY);

console.log("ENV CHECK:", process.env.GROQ_API_KEY);
console.log("RAILWAY KEY:", process.env.GROQ_API_KEY);


require("dotenv").config();

console.log("ENV KEY EXISTS:", !!process.env.GROQ_API_KEY);
console.log("ENV KEY VALUE:", process.env.GROQ_API_KEY);


console.log("SERVER FILE IS RUNNING");

require("dotenv").config();

console.log("ENV FILE KEY:", process.env.GROQ_API_KEY);


require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── POST /api/chat ────────────────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;

  // 1. Validate input
  if (!message || typeof message !== "string" || message.trim() === "") {
    return res.status(400).json({ error: "Message is required and must be a non-empty string." });
  }

  // 2. Validate API key presence (never send it to the client)
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set in environment variables.");
    return res.status(500).json({ error: "Server configuration error: API key is missing." });
  }

  // 3. Build conversation history for the Groq request
  const systemMessage = {
    role: "system",
    content:
      "You are a helpful, friendly, and knowledgeable AI assistant. " +
      "Provide clear, concise, and accurate responses. " +
      "If you are unsure about something, say so honestly.",
  };

  // Sanitise and cap history to last 10 exchanges to keep context window manageable
  const sanitisedHistory = Array.isArray(history)
    ? history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .slice(-20) // keep last 20 messages (10 exchanges)
    : [];

  const messages = [
    systemMessage,
    ...sanitisedHistory,
    { role: "user", content: message.trim() },
  ];

  // 4. Call Groq API (OpenAI-compatible endpoint)
  try {
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages,
        max_tokens: 1024,
        temperature: 0.7,
        top_p: 1,
        stream: false,
      }),
    });

    // 5. Handle non-OK responses from Groq
    if (!groqResponse.ok) {
      const errorBody = await groqResponse.text();
      console.error(`Groq API error ${groqResponse.status}:`, errorBody);

      if (groqResponse.status === 401) {
        return res.status(500).json({ error: "Invalid API key. Check your GROQ_API_KEY." });
      }
      if (groqResponse.status === 429) {
        return res.status(429).json({ error: "Rate limit reached. Please wait a moment and try again." });
      }
      return res.status(502).json({ error: "The AI service returned an error. Please try again." });
    }

    // 6. Parse and validate the Groq response
    const data = await groqResponse.json();

    if (
      !data.choices ||
      !Array.isArray(data.choices) ||
      data.choices.length === 0 ||
      !data.choices[0].message ||
      typeof data.choices[0].message.content !== "string"
    ) {
      console.error("Unexpected Groq response shape:", JSON.stringify(data));
      return res.status(502).json({ error: "Received an unexpected response from the AI service." });
    }

    const reply = data.choices[0].message.content.trim();

    // 7. Return the reply to the frontend
    return res.json({ reply });
  } catch (err) {
    // Network error or JSON parse failure
    console.error("Error calling Groq API:", err);
    return res.status(500).json({ error: "Failed to reach the AI service. Check your internet connection." });
  }
});

// ── Fallback: serve index.html for any unknown route ─────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  AI Chat App is running!`);
  console.log(`   Local:  http://localhost:${PORT}\n`);
});
