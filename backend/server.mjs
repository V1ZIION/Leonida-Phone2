import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: true }));
app.use(express.json({ limit: "6mb" }));

const apiKey = process.env.OPENAI_API_KEY;
const accessCode = process.env.APP_ACCESS_CODE;
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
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

app.post("/api/vehicle-identify", rateLimit, authorize, async (req, res) => {
  if (!client) return res.status(503).json({ error: "Vehicle recognition is not configured on the server." });
  const image = req.body?.image;
  if (typeof image !== "string" || image.length < 1000 || image.length > 5_500_000) return res.status(400).json({ error: "A valid camera image is required." });
  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: "Identify the real-world vehicle in the supplied photograph. Return only JSON with keys make, model, year, body_style, confidence, notes. Be conservative: if exact model is unclear, identify only the make or broad family and explain uncertainty. Never invent a precise model. If no car is visible, use make Unknown, model Not identified, confidence 0. confidence must be 0 to 1. Do not provide security-system details.",
      input: [{ role: "user", content: [{ type: "input_text", text: "Identify the most prominent real car in this image." }, { type: "input_image", image_url: "data:image/jpeg;base64," + image, detail: "high" }] }],
      text: { format: { type: "json_object" } }
    });
    const result = JSON.parse(response.output_text || "{}");
    const make = String(result.make || "Unknown").slice(0, 60);
    const modelName = String(result.model || "Not identified").slice(0, 80);
    const confidence = Math.max(0, Math.min(1, Number(result.confidence) || 0));
    if (confidence < 0.45 || make === "Unknown") return res.json({ identified: false, make: "Unknown", model: "Could not identify confidently", confidence, notes: String(result.notes || "Try a clearer photo showing the front, side, or rear.") });
    res.json({ identified: true, make, model: modelName, year: String(result.year || "").slice(0, 12), bodyStyle: String(result.body_style || "").slice(0, 40), confidence, notes: String(result.notes || "").slice(0, 240) });
  } catch (error) { console.error("Vehicle identification failed:", error?.message || error); res.status(502).json({ error: "Vehicle recognition is temporarily unavailable." }); }
});

const port = Number(process.env.PORT || 10000);
app.listen(port, "0.0.0.0", () => {
  console.log("Leonida Phone AI server listening on port " + port);
});
