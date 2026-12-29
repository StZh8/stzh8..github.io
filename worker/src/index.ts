interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
}

const APP_URL = "https://stzh8.github.io/stzh8..github.io/";
const PRODUCT_URL = "https://www.microsoft.com/it-it/d/windows-11-pro/dg7gmgf0d8h4";

async function telegram(env: Env, method: string, payload: unknown) {
  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Telegram API returned HTTP ${response.status}`);
  const result = await response.json<{ ok: boolean; description?: string }>();
  if (!result.ok) throw new Error(result.description || "Telegram API error");
}

function isStart(text: string): boolean {
  return /^\/start(?:@[A-Za-z0-9_]+)?(?:\s|$)/i.test(text.trim());
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response("Operazione Windows 11 Pro — webhook attivo.", { status: 200 });
    }
    if (request.method !== "POST" || url.pathname !== "/telegram") {
      return new Response("Not found", { status: 404 });
    }

    if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("Unauthorized", { status: 401 });
    }

    let update: any;
    try {
      update = await request.json();
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    const message = update?.message ?? update?.edited_message;
    const chatId = message?.chat?.id;
    const text = typeof message?.text === "string" ? message.text : "";

    if (!chatId || !text) return new Response("OK");

    try {
      if (isStart(text)) {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: "🕵️ <b>Benvenuto nell'Operazione Windows 11 Pro.</b>\n\nLa tua pratica è ancora aperta. Il reparto anti-procrastinazione ha già compilato tre moduli per segnalare la tua assenza di progressi.\n\nNessuna pressione. Solo un promemoria con una certa personalità. 😏",
          parse_mode: "HTML",
          reply_markup: {
            inline_keyboard: [
              [{ text: "🕵️ APRI LA MISSIONE INTERATTIVA", web_app: { url: APP_URL } }],
              [{ text: "🛒 BASTA RINVII — ACQUISTA", url: PRODUCT_URL }],
            ],
          },
        });
      } else if (/^\/(help|aiuto)(?:@[A-Za-z0-9_]+)?$/i.test(text.trim())) {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: "📁 <b>Ufficio informazioni</b>\n\n/start — riapre il dossier della missione.\n\nPer acquistare Windows 11 Pro, usa il pulsante nel dossier. Il reparto scuse è già al completo.",
          parse_mode: "HTML",
        });
      }
    } catch (error) {
      console.error("Telegram reply failed", error);
      // Return 200 to avoid Telegram retry storms; the error remains in Worker logs.
    }

    return new Response("OK");
  },
};