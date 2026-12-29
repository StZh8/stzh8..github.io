interface Env {
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  TELEGRAM_CHAT_ID: string;
}

const APP_URL = "https://stzh8.github.io/stzh8..github.io/";
const PRODUCT_URL = "https://www.microsoft.com/it-it/d/windows-11-pro/dg7gmgf0d8h4";

const WIDGET_HTML = `<div style="font-family:system-ui,sans-serif;color:#eef4ff;background:#0b1220;padding:16px;border:1px solid #263650;border-radius:16px">
  <div style="font-size:11px;letter-spacing:2px;color:#9eb6d5">UNITÀ ANTI-PROCRASTINAZIONE · DOSSIER 11-PRO</div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0 4px"><strong style="font-size:20px">CENTRO DI COMANDO</strong><span id="status" style="font-size:10px;color:#f3bd65">● CASO APERTO</span></div>
  <div style="font-size:13px;color:#aabbd1;margin-bottom:14px">Windows 11 Pro: una decisione che sta diventando un documentario.</div>
  <div style="display:flex;justify-content:space-between;font-size:11px;color:#9eb6d5"><span>INDICE DI PROCRASTINAZIONE</span><b id="score">25%</b></div>
  <div style="height:7px;background:#1d2b40;border-radius:8px;overflow:hidden;margin:7px 0 12px"><div id="bar" style="height:100%;width:25%;background:#e8a94e;border-radius:8px"></div></div>
  <div id="message" style="font-size:13px;color:#d9e4f2;margin:8px 0 14px">Agente, la situazione è stabile. Purtroppo.</div>
  <button id="defer" style="width:100%;padding:12px;border:1px solid #53647b;border-radius:10px;background:#18263a;color:#fff;font-weight:700;margin-bottom:8px">😈 RIMANDA ANCORA</button>
  <button id="complete" style="width:100%;padding:12px;border:0;border-radius:10px;background:#176b50;color:#fff;font-weight:700">✅ MISSIONE COMPIUTA</button>
  <a href="${PRODUCT_URL}" style="display:block;text-align:center;color:#8ebcff;font-size:12px;margin-top:13px;text-decoration:none">ACQUISTA WINDOWS 11 PRO ↗</a>
  <div id="reply" aria-live="polite" style="font-size:11px;color:#9eb6d5;margin-top:10px;min-height:16px"></div>
  <script>(() => {
    const W=window.TelegramWidget;
    const $=id=>document.getElementById(id);
    let state={delays:0,completed:false};
    let confirming=false;
    const read=()=>{try{state={...state,...JSON.parse(W.chatData||"{}")}}catch(_){}};
    const render=()=>{
      read();
      const score=state.completed?100:Math.min(99,25+state.delays*12);
      $("score").textContent=score+"%";
      $("bar").style.width=score+"%";
      $("status").textContent=state.completed?"● MISSIONE CHIUSA":"● CASO APERTO";
      $("status").style.color=state.completed?"#72d6a8":"#f3bd65";
      $("message").textContent=state.completed?"Operazione conclusa. Il reparto acquisti chiede una foto della ricevuta. Scherziamo. Quasi.":state.delays?"Rinvii registrati: "+state.delays+". La direzione ha smesso di fingere stupore.":"Agente, la situazione è stabile. Purtroppo.";
      $("defer").disabled=state.completed;
      $("complete").disabled=state.completed;
      $("complete").textContent=state.completed?"🏆 OPERAZIONE CHIUSA":"✅ MISSIONE COMPIUTA";
    };
    const send=async data=>{
      $("defer").disabled=true;
      $("complete").disabled=true;
      $("reply").textContent="Il reparto sta elaborando la pratica…";
      try{const a=await W.request(data);$("reply").textContent=a.result||"Pratica aggiornata.";}
      catch(_){$("reply").textContent="Errore di comunicazione. Riprova tra poco.";}
      finally{render();}
    };
    W.onEvent("chatDataChanged",render);
    render();
    $("defer").addEventListener("click",()=>{if(!state.completed)send("defer:"+Math.min(999,state.delays+1));});
    $("complete").addEventListener("click",()=>{
      if(state.completed)return;
      if(!confirming){
        confirming=true;
        $("complete").textContent="CONFERMA: HO ACQUISTATO";
        $("reply").textContent="Conferma solo se l'acquisto è davvero concluso.";
        return;
      }
      send("complete");
    });
  })();</script>
</div>`;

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
  return /^\/(start|widget)(?:@[A-Za-z0-9_]+)?(?:\s|$)/i.test(text.trim());
}

async function sendMissionWidget(env: Env, chatId: number) {
  try {
    await telegram(env, "sendWidget", {
      chat_id: chatId, html: WIDGET_HTML,
      chat_data: JSON.stringify({ delays: 0, completed: false }),
      allow_queries: true,
      caption: "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b> · Il centro di comando è operativo.",
      parse_mode: "HTML",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("sendWidget failed; using Mini App fallback:", detail);
    const safeDetail = detail.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").slice(0, 220);
    await telegram(env, "sendMessage", {
      chat_id: chatId,
      text: "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b>\n\nIl widget non è stato accettato da Telegram. Il dossier classico resta operativo.\n\n<b>Dettaglio tecnico:</b> " + safeDetail,
      parse_mode: "HTML",
      reply_markup: { inline_keyboard: [
        [{ text: "🕵️ APRI LA MISSIONE INTERATTIVA", web_app: { url: APP_URL } }],
        [{ text: "🛒 BASTA RINVII — ACQUISTA", url: PRODUCT_URL }],
      ] },
    });
  }
}

async function handleWidgetQuery(update: any, env: Env) {
  const query = update.widget_query;
  const chatId = query?.chat?.id;
  const messageId = query?.message_id;
  const userId = query?.from?.id;
  const data = typeof query?.data === "string" ? query.data : "";
  if (!query?.id) return;

  if (String(chatId) !== String(env.TELEGRAM_CHAT_ID) || String(userId) !== String(env.TELEGRAM_CHAT_ID)) {
    await telegram(env, "answerWidgetQuery", { widget_query_id: query.id, data: "Accesso negato: questa pratica appartiene a un altro agente." });
    return;
  }

  let chatData: { delays: number; completed: boolean } | null = null;
  let reply = "Comando non riconosciuto. Il reparto tecnico è perplesso.";
  if (/^defer:\\d+$/.test(data)) {
    chatData = { delays: Math.max(0, Math.min(999, Number(data.split(":")[1]))), completed: false };
    reply = "Rinvio protocollato. La tua pratica ha appena guadagnato un altro timbro.";
  } else if (data === "complete") {
    chatData = { delays: 0, completed: true };
    reply = "Missione dichiarata conclusa. Il reparto festeggiamenti è stato avvisato.";
  }

  await telegram(env, "answerWidgetQuery", { widget_query_id: query.id, data: reply });
  if (chatData && chatId && messageId) {
    await telegram(env, "editMessageWidgetData", { chat_id: chatId, message_id: messageId, chat_data: JSON.stringify(chatData) });
  }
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
      if (update?.widget_query) {
        await handleWidgetQuery(update, env);
        return new Response("OK");
      }
      const message = update?.message ?? update?.edited_message;
      const chatId = message?.chat?.id;
      const text = typeof message?.text === "string" ? message.text : "";
      if (!chatId || !text) return new Response("OK");

      if (isStart(text)) {
        await sendMissionWidget(env, chatId);
      } else if (/^\/(help|aiuto)(?:@[A-Za-z0-9_]+)?$/i.test(text.trim())) {
        await telegram(env, "sendMessage", {
          chat_id: chatId,
          text: "📁 <b>Ufficio informazioni</b>\n\n/start — apre il centro di comando interattivo.\n/widget — invia un nuovo pannello.\n\nPer acquistare Windows 11 Pro, usa il link nel widget. Il reparto scuse è già al completo.",
          parse_mode: "HTML",
        });
      }
    } catch (error) {
      console.error("Telegram update handling failed", error);
    }
    return new Response("OK");
  },
};
