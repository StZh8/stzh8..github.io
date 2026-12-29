interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  TELEGRAM_CHAT_ID: string;
}

const APP_URL = "https://stzh8.github.io/stzh8..github.io/";
const PRODUCT_URL = "https://www.microsoft.com/it-it/d/windows-11-pro/dg7gmgf0d8h4";

async function telegram(env: Env, method: string, payload: unknown): Promise<any> {
  const response = await fetch("https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json<any>();
  if (!response.ok || !result.ok) throw new Error(result.description || "Telegram API returned HTTP " + response.status);
  return result.result;
}

function isStart(text: string): boolean {
  return /^\/start(?:@[A-Za-z0-9_]+)?(?:\s|$)/i.test(text.trim());
}

async function sendMissionMessage(env: Env, chatId: number) {
  await telegram(env, "sendMessage", {
    chat_id: chatId,
    text: "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b>\n\n📁 <b>RAPPORTO RISERVATO DELL'UNITÀ ANTI-PROCRASTINAZIONE</b>\n\nÈ passato un altro giorno. Windows 11 Pro continua a non essere acquistato.\n\nLa direzione ha esaminato le tue giustificazioni:\n• «Lo compro domani» — già sentita.\n• «Aspetto un'offerta» — sospetto.\n• «Prima devo pensarci» — procrastinazione aggravata.\n\n📌 <b>Conclusione:</b> il budget è pronto, il pulsante è pronto. Manca solo un piccolo dettaglio: tu.\n\n🛒 La missione continua. Windows 11 Pro non si comprerà da solo. Purtroppo.",
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: [
      [{ text: "🕵️ APRI LA MISSIONE INTERATTIVA", web_app: { url: APP_URL } }],
      [{ text: "🛒 BASTA RINVII — ACQUISTA", url: PRODUCT_URL }],
    ] },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/") return new Response("Operazione Windows 11 Pro — webhook attivo.", { status: 200 });
    if (request.method !== "POST" || url.pathname !== "/telegram") return new Response("Not found", { status: 404 });
    if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.TELEGRAM_WEBHOOK_SECRET) return new Response("Unauthorized", { status: 401 });

    let update: any;
    try { update = await request.json(); } catch { return new Response("Bad request", { status: 400 }); }

    try {
       const message = update?.message ?? update?.edited_message;
      const chatId = message?.chat?.id;
      const text = typeof message?.text === "string" ? message.text : "";
      if (!chatId || !text) return new Response("OK");

      if (isStart(text)) {
        await sendMissionMessage(env, chatId);
      } else if (/^\/(help|aiuto)(?:@[A-Za-z0-9_]+)?$/i.test(text.trim())) {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: "📁 <b>Ufficio informazioni</b>\n\n/start — apre il dossier della missione.\n/help — mostra queste informazioni.\n\nPer acquistare Windows 11 Pro, usa il pulsante qui sotto.",
          parse_mode: "HTML",
        });
      }
    } catch (error) {
      console.error("Telegram update handling failed", error);
    }
    return new Response("OK");
  },
};
