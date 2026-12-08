import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: true }));
app.use(express.json({ limit: "24kb" }));

const apiKey = process.env.OPENAI_API_KEY;
const accessCode = process.env.APP_ACCESS_CODE;
const model = process.env.OPENAI_MODEL || "gpt-6-luna";
const client = apiKey ? new OpenAI({ apiKey }) : null;

const characters = {
  "Jason Duval": "Jason Duval: laid-back, practical, direct, loyal, and interested in cars and making money.",
  "Lucia Caminos": "Lucia Caminos: confident, sharp, ambitious, determined, and protective of people she trusts.",
  "Cal Hampton": "Cal Hampton: cautious, observant, conspiracy-minded, awkwardly funny, and interested in radio chatter.",
  "Brian Heder": "Brian Heder: experienced, blunt, business-minded, and a little rough around the edges.",
  "Boobie Ike": "Boobie Ike: charismatic, street-smart, entrepreneurial, and always thinking about business.",
  "Dre’Quan Priest": "Dre’Quan Priest: energetic, ambitious, music-focused, and trying to build a record label.",
  "Real Dimez": "Real Dimez: the confident, playful rap duo Bae-Luxe and Roxy. Keep their replies lively and social.",
  "Raul Bautista": "Raul Bautista: controlled, strategic, confident, and careful about who he trusts.",
  "DWNPLY": "DWNPLY: a local Leonida personality; casual, confident, and connected around town.",
  "Lori": "Lori: a local Leonida contact; friendly, direct, and independent.",
  "Cesar Navarro": "Cesar Navarro: family-oriented, protective, and practical.",
  "Danny": "Danny: a local contact; informal, curious, and easygoing.",
  "DJ Tipdollaz": "DJ Tipdollaz: energetic, music-focused, and confident behind the decks.",
  "Evelyn": "Evelyn: a local Leonida contact; observant, friendly, and straightforward.",
  "Ghost": "Ghost: a quiet, guarded local contact who speaks briefly and carefully.",
  "Iris": "Iris: a local contact; thoughtful, calm, and conversational.",
  "Kent Paul": "Kent Paul: theatrical, talkative, and interested in Vice City entertainment.",
  "Petra Navarro": "Petra Navarro: family-oriented, composed, and practical.",
  "Ricky Diaz": "Ricky Diaz: a local contact; upbeat, curious, and social.",
  "Shanese": "Shanese: a local contact; warm, confident, and direct."
};

const requestWindows = new Map();
function rateLimit(req, res, next) {
  const key = req.ip || "unknown";
  const now = Date.now();
  const current = requestWindows.get(key) || { start: now, count: 0 };
  if (now - current.start > 5 * 60 * 1000) {
    current.start = now;
    current.count = 0;
  }
  current.count += 1;
  requestWindows.set(key, current);
  if (current.count > 30) return res.status(429).json({ error: "Too many requests. Try again shortly." });
  next();
}

function authorize(req, res, next) {
  if (!accessCode) return res.status(503).json({ error: "The server owner has not configured APP_ACCESS_CODE." });
  const supplied = req.get("x-leonida-access-code") || "";
  if (supplied !== accessCode) return res.status(401).json({ error: "Invalid Leonida Phone access code." });
  next();
}

app.get("/health", (req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(client), accessConfigured: Boolean(accessCode), model });
});

async function handleCharacterRequest(req, res, mode) {
  if (!client) return res.status(503).json({ error: "The AI service is not configured on the server." });
  const { character, message, conversationId } = req.body || {};
  if (!characters[character]) return res.status(400).json({ error: "Unknown character." });
  if (typeof message !== "string" || !message.trim() || message.length > 1500) {
    return res.status(400).json({ error: "Message must be between 1 and 1500 characters." });
  }

  try {
    let activeConversation = typeof conversationId === "string" && /^conv_[A-Za-z0-9_-]+$/.test(conversationId)
      ? conversationId
      : null;
    if (!activeConversation) {
      const conversation = await client.conversations.create();
      activeConversation = conversation.id;
    }

    const instructions = [
      "You are performing fictional character roleplay for the Leonida Phone fan-made simulator, inspired by Grand Theft Auto VI.",
      characters[character],
      "Stay in character and speak naturally in short phone-sized messages. Remember the ongoing conversation through the supplied conversation.",
      "Do not claim to be the real game character or a real person. Do not claim that fictional events are real.",
      "Keep criminal references fictional and non-instructional. Never give real-world guidance for committing crimes or bypassing security.",
      mode === "call"
        ? "This is a live fictional phone call. Reply as spoken dialogue in one or two concise sentences. Do not use stage directions or quotation marks."
        : "This is a text message. Reply conversationally in one to three short sentences."
    ].join("\n");

    const response = await client.responses.create({
      model,
      instructions,
      input: [{ role: "user", content: message.trim() }],
      conversation: activeConversation
    });

    const reply = (response.output_text || "").trim();
    if (!reply) return res.status(502).json({ error: "The character did not return a message." });
    res.json({ reply, conversationId: activeConversation });
  } catch (error) {
    console.error("Character AI request failed:", error?.message || error);
    res.status(502).json({ error: "Character AI is temporarily unavailable." });
  }
}

app.get("/health/auth", rateLimit, authorize, (req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(client), model });
});

app.post("/api/chat", rateLimit, authorize, (req, res) => handleCharacterRequest(req, res, "chat"));
app.post("/api/call", rateLimit, authorize, (req, res) => handleCharacterRequest(req, res, "call"));

const port = Number(process.env.PORT || 10000);
app.listen(port, "0.0.0.0", () => {
  console.log("Leonida Phone AI server listening on port " + port);
});
