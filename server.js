import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const GEMINI_KEY = process.env.GEMINI_KEY;

/* ===============================
   ANALISI IMMAGINE (VISION)
================================ */
app.post("/analyze", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: "Immagine mancante" });

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                text:
`Identifica il Pokémon nell'immagine.
Rispondi SEMPRE in JSON:
{
 "name": "EnglishName",
 "name_it": "Nome Italiano",
 "desc": "Descrizione breve ed energica in italiano",
 "types": ["Tipo 1", "Tipo 2"],
 "moves": ["Mossa 1", "Mossa 2", "Mossa 3"]
}`
              },
              { inlineData: { mimeType: "image/png", data: image } }
            ]
          }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    res.json(await r.json());
  } catch (e) {
    console.error("Analyze error:", e);
    res.status(500).json({ error: "Errore analisi" });
  }
});

/* ===============================
   TEXT TO SPEECH (ROTOM)
================================ */
app.post("/tts", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Testo mancante" });

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Sei Smart Rotom dell'anime Pokémon. Voce energica, veloce, acuta. Aggiungi sempre "Zzt!".
Testo: ${text}`
            }]
          }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Zephyr" }
              }
            }
          }
        })
      }
    );

    res.json(await r.json());
  } catch (e) {
    console.error("TTS error:", e);
    res.status(500).json({ error: "Errore TTS" });
  }
});

/* ===============================
   HEALTH CHECK
================================ */
app.get("/", (_, res) => {
  res.send("Rotom Backend ONLINE ⚡");
});

app.listen(3000, () =>
  console.log("⚡ Rotom backend attivo sulla porta 3000")
);
