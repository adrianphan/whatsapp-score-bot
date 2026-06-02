# WhatsApp Score Bot

A Node.js WhatsApp bot that lets people ask for a game score and get a box score back.

This MVP uses:

- Node.js
- Express
- Twilio WhatsApp
- ESPN public site endpoints
- NBA as the first supported league

## Example WhatsApp messages

```text
score lakers
box score warriors
what was the lakers score?
box score celtics vs knicks
score yesterday dodgers
help
```

For the first version, NBA works best. The code is structured so we can add NFL, MLB, NHL, college football, and fantasy later.

## Important WhatsApp note

This project is built as a WhatsApp bot that people message directly.

Native WhatsApp group chat behavior is limited depending on provider/API access. Twilio supports WhatsApp messaging and offers a Conversations-based group-style workaround, but this MVP starts with the reliable direct-message flow.

## Project structure

```text
whatsapp-score-bot/
  src/
    commands/
      handleMessage.js
    services/
      espn.js
      twilio.js
    utils/
      dates.js
      normalize.js
    server.js
  .env.example
  package.json
  README.md
```

## Setup

### 1. Install Node.js

Use Node.js 18 or newer.

Check your version:

```bash
node -v
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

```bash
cp .env.example .env
```

Fill in your Twilio credentials.

For local testing with the Twilio WhatsApp Sandbox, your number will usually be:

```text
whatsapp:+14155238886
```

### 4. Start the bot

```bash
npm run dev
```

You should see:

```text
WhatsApp Score Bot running on port 3000
```

### 5. Test locally

Open:

```text
http://localhost:3000/health
```

You should get:

```json
{"ok":true}
```

### 6. Expose your local server with ngrok

Install ngrok, then run:

```bash
ngrok http 3000
```

Copy the HTTPS forwarding URL.

Example:

```text
https://abc123.ngrok-free.app
```

### 7. Set your Twilio webhook

In Twilio, set the WhatsApp incoming message webhook to:

```text
https://abc123.ngrok-free.app/webhook/whatsapp
```

Use method:

```text
POST
```

### 8. Try it in WhatsApp

Send:

```text
help
```

Then try:

```text
score lakers
box score lakers
```

## API endpoints

### Health check

```http
GET /health
```

### WhatsApp webhook

```http
POST /webhook/whatsapp
```

### Browser testing endpoint

You can test without WhatsApp:

```http
GET /test?message=score%20lakers
```

## How the bot works

1. A user sends a WhatsApp message to your Twilio number.
2. Twilio sends the message to `/webhook/whatsapp`.
3. The bot parses the message.
4. The ESPN service searches recent NBA games.
5. The bot returns either a score summary or a compact box score.

## Current limitations

- NBA is the first supported league.
- It searches recent games around today and yesterday.
- It is designed for direct WhatsApp messages first.
- ESPN public endpoints may change because they are not guaranteed as a formal public API.

## Next features

- Add MLB/NFL/NHL support
- Add team aliases for every league
- Add live game status
- Add group-style Twilio Conversations support
- Add scheduled daily game recaps
- Add player prop and fantasy football commands
