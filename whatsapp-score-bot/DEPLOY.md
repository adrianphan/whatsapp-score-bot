# Deploy Options

## Option A: Local computer + ngrok

Best for first testing.

```bash
npm install
npm run dev
ngrok http 3000
```

Set Twilio webhook:

```text
https://YOUR-NGROK-URL.ngrok-free.app/webhook/whatsapp
```

## Option B: Render

1. Push this folder to GitHub.
2. Create a new Render Web Service.
3. Build command:

```bash
npm install
```

4. Start command:

```bash
npm start
```

5. Add environment variables from `.env.example`.
6. Use the Render URL as your Twilio webhook:

```text
https://YOUR-APP.onrender.com/webhook/whatsapp
```

## Option C: Railway

1. Push this folder to GitHub.
2. Import the repo into Railway.
3. Add environment variables.
4. Deploy.
5. Use the Railway URL as your Twilio webhook.
