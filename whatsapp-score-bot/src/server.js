import express from "express";
import dotenv from "dotenv";
import twilio from "twilio";
import { handleIncomingMessage } from "./commands/handleMessage.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Twilio sends webhook payloads as application/x-www-form-urlencoded.
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", (req, res) => {
  res.type("text").send("WhatsApp Score Bot is running. Try /health or /test?message=score%20lakers");
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/test", async (req, res) => {
  try {
    const message = req.query.message || "help";
    const reply = await handleIncomingMessage(String(message));
    res.type("text").send(reply);
  } catch (error) {
    console.error(error);
    res.status(500).type("text").send("Something went wrong.");
  }
});

app.post("/webhook/whatsapp", async (req, res) => {
  const twiml = new twilio.twiml.MessagingResponse();

  try {
    const incomingMessage = req.body.Body || "";
    const reply = await handleIncomingMessage(incomingMessage);
    twiml.message(reply);
  } catch (error) {
    console.error("Webhook error:", error);
    twiml.message("Sorry, I had trouble getting that score. Try: score lakers");
  }

  res.type("text/xml").send(twiml.toString());
});

app.listen(port, () => {
  console.log(`WhatsApp Score Bot running on port ${port}`);
});
