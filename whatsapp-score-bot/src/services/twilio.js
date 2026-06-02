import twilio from "twilio";

export function createTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error("Missing TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN");
  }

  return twilio(accountSid, authToken);
}

export async function sendWhatsAppMessage({ to, body }) {
  const client = createTwilioClient();
  const from = process.env.TWILIO_WHATSAPP_NUMBER;

  if (!from) {
    throw new Error("Missing TWILIO_WHATSAPP_NUMBER");
  }

  return client.messages.create({
    from,
    to,
    body
  });
}
