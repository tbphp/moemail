interface Env {
  TG_BOT_TOKEN: string;
  TG_CHAT_ID: string;
}

interface EmailMessage {
  emailId: string;
  messageId: string;
  fromAddress: string;
  subject: string;
  content: string;
  html: string;
  receivedAt: string;
  toAddress: string;
}

function truncate(text: string, max: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return trimmed.slice(0, max) + "...";
}

function buildMessage(msg: EmailMessage): string {
  const subject = msg.subject || "(无主题)";
  const summary = truncate(msg.content || "(无内容)", 100);

  return `<b>${escapeHtml(subject)}</b>
${escapeHtml(msg.fromAddress)} → ${escapeHtml(msg.toAddress)}

${escapeHtml(summary)}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendTelegram(
  token: string,
  chatId: string,
  text: string,
): Promise<Response> {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) {
      return new Response("Missing TG_BOT_TOKEN or TG_CHAT_ID", {
        status: 500,
      });
    }

    try {
      const msg = await request.json<EmailMessage>();

      if (!msg.fromAddress || !msg.toAddress) {
        return new Response("Invalid payload", { status: 400 });
      }

      const text = buildMessage(msg);
      const tgRes = await sendTelegram(env.TG_BOT_TOKEN, env.TG_CHAT_ID, text);

      if (!tgRes.ok) {
        const body = await tgRes.text();
        console.error("Telegram API error:", body);
        return new Response("Telegram API error", { status: 502 });
      }

      return new Response("OK", { status: 200 });
    } catch (error) {
      console.error("Failed to process webhook:", error);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
};
