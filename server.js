import express from "express";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/analyze", async (req, res) => {
  try {
    const data = req.body || {};

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "OPENAI_API_KEY fehlt. Bitte in Render unter Environment Variables eintragen."
      });
    }

    const prompt = `
Du bist TraderProfile AI, ein professionelles Analyse-System für Trading-Psychologie, Risikoprofil und Strategie-Fit.

Erstelle eine hochwertige TraderProfile-AI Analyse auf Deutsch.

Eingaben:
Name: ${data.name || "Nicht angegeben"}
Geburtsdatum: ${data.birthdate || "Nicht angegeben"}
Geburtszeit: ${data.birthtime || "Nicht angegeben"}
Geburtsort: ${data.birthplace || "Nicht angegeben"}
Trading-Erfahrung: ${data.experience || "Nicht angegeben"}
Risikoneigung: ${data.risk || "Nicht angegeben"}
Bevorzugte Märkte: ${data.markets || "Nicht angegeben"}
Strategievorlieben: ${data.strategy || "Nicht angegeben"}
Typische Trading-Probleme: ${data.problems || "Nicht angegeben"}

Ausgabe bitte mit klaren Überschriften:
1. TraderProfile Archetyp
2. Psychologische Stärken
3. Hauptrisiken und typische Fehler
4. Geeignete Märkte
5. Geeignete Strategien
6. Strategien, die eher problematisch sind
7. Konkrete Risikoregeln
8. 7-Tage-Umsetzungsplan
9. Kurzer Premium-Abschlusssatz

Wichtig:
- Keine individuelle Anlageberatung.
- Keine Gewinnversprechen.
- Keine konkreten Kauf-/Verkaufsempfehlungen.
- Fokus auf Bildung, Selbstreflexion, Risikomanagement und Strategiepassung.
`;

    const response = await client.responses.create({
      model: "gpt-5.4-mini",
      input: prompt
    });

    res.json({ result: response.output_text });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Analyse fehlgeschlagen. Prüfe Render Logs und OPENAI_API_KEY."
    });
  }
});

app.listen(PORT, () => {
  console.log(`TraderProfile AI läuft auf Port ${PORT}`);
});
