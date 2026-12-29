import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

ROME = ZoneInfo("Europe/Rome")
PRODUCT_URL = "https://www.microsoft.com/it-it/d/windows-11-pro/dg7gmgf0d8h4"
APP_URL = "https://stzh8.github.io/stzh8..github.io/"

MESSAGES = [
    "Gli esperti confermano: rimandare l'acquisto non installa Windows da solo. Abbiamo verificato.",
    "Ultim'ora: Windows 11 Pro è ancora disponibile. Anche la tua capacità di rimandare, a quanto pare.",
    "Non vogliamo metterti fretta. Però sono passati abbastanza caffè.",
    "La pratica è ancora sulla scrivania. La scrivania chiede aggiornamenti.",
    "Un piccolo clic per te, un grande passo per la produttività. O almeno per questa storia.",
    "Il reparto pazienza comunica: nessuna novità. Il reparto ironia è operativo.",
    "Puoi continuare a pensarci. Oppure risolvere la questione in meno tempo di una pausa caffè.",
    "Windows 11 Pro non busserà alla porta. Abbiamo controllato.",
    "Il mistero del secolo: perché è ancora da comprare? La soluzione è sorprendentemente semplice.",
    "Non è un ultimatum. È un promemoria con una certa personalità.",
    "La procrastinazione è un'arte. Ma oggi potresti dedicarti a un hobby diverso.",
    "Il tuo futuro Windows ti manda un saluto. E un link."
]

WIDGET_HTML = """<div style="font-family:system-ui,sans-serif;color:#eef4ff;background:#0b1220;padding:16px;border:1px solid #263650;border-radius:16px">
<div style="font-size:11px;letter-spacing:2px;color:#9eb6d5">UNITÀ ANTI-PROCRASTINAZIONE · DOSSIER 11-PRO</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0 4px"><strong style="font-size:20px">CENTRO DI COMANDO</strong><span id="status" style="font-size:10px;color:#f3bd65">● CASO APERTO</span></div>
<div style="font-size:13px;color:#aabbd1;margin-bottom:14px">Windows 11 Pro: una decisione che sta diventando un documentario.</div>
<div style="display:flex;justify-content:space-between;font-size:11px;color:#9eb6d5"><span>INDICE DI PROCRASTINAZIONE</span><b id="score">25%</b></div>
<div style="height:7px;background:#1d2b40;border-radius:8px;overflow:hidden;margin:7px 0 12px"><div id="bar" style="height:100%;width:25%;background:#e8a94e;border-radius:8px"></div></div>
<div id="message" style="font-size:13px;color:#d9e4f2;margin:8px 0 14px">Agente, la situazione è stabile. Purtroppo.</div>
<button id="defer" style="width:100%;padding:12px;border:1px solid #53647b;border-radius:10px;background:#18263a;color:#fff;font-weight:700;margin-bottom:8px">😈 RIMANDA ANCORA</button>
<button id="complete" style="width:100%;padding:12px;border:0;border-radius:10px;background:#176b50;color:#fff;font-weight:700">✅ MISSIONE COMPIUTA</button>
<a href="__PRODUCT_URL__" style="display:block;text-align:center;color:#8ebcff;font-size:12px;margin-top:13px;text-decoration:none">ACQUISTA WINDOWS 11 PRO ↗</a>
<div id="reply" aria-live="polite" style="font-size:11px;color:#9eb6d5;margin-top:10px;min-height:16px"></div>
<script>(() => { const W=window.TelegramWidget; const $=id=>document.getElementById(id); let state={delays:0,completed:false}; let confirming=false; const read=()=>{try{state={...state,...JSON.parse(W.chatData||"{}")}}catch(_){}}; const render=()=>{read(); const score=state.completed?100:Math.min(99,25+state.delays*12); $("score").textContent=score+"%"; $("bar").style.width=score+"%"; $("status").textContent=state.completed?"● MISSIONE CHIUSA":"● CASO APERTO"; $("status").style.color=state.completed?"#72d6a8":"#f3bd65"; $("message").textContent=state.completed?"Operazione conclusa. Il reparto acquisti chiede una foto della ricevuta. Scherziamo. Quasi.":state.delays?"Rinvii registrati: "+state.delays+". La direzione ha smesso di fingere stupore.":"Agente, la situazione è stabile. Purtroppo."; $("defer").disabled=state.completed; $("complete").disabled=state.completed; $("complete").textContent=state.completed?"🏆 OPERAZIONE CHIUSA":"✅ MISSIONE COMPIUTA";}; const send=async data=>{ $("defer").disabled=true; $("complete").disabled=true; $("reply").textContent="Il reparto sta elaborando la pratica…"; try{const a=await W.request(data); $("reply").textContent=a.result||"Pratica aggiornata.";}catch(_){$("reply").textContent="Errore di comunicazione. Riprova tra poco.";}finally{render();}}; W.onEvent("chatDataChanged",render); render(); $("defer").addEventListener("click",()=>{if(!state.completed)send("defer:"+Math.min(999,state.delays+1));}); $("complete").addEventListener("click",()=>{if(state.completed)return;if(!confirming){confirming=true;$("complete").textContent="CONFERMA: HO ACQUISTATO";$("reply").textContent="Conferma solo se l'acquisto è davvero concluso.";return;}send("complete");}); })();</script></div>""".replace("__PRODUCT_URL__", PRODUCT_URL)

def telegram(token: str, method: str, payload: dict) -> dict:
    request = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/{method}",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        result = json.loads(response.read().decode("utf-8"))
    if not result.get("ok"):
        raise RuntimeError(result.get("description", "Telegram API error"))
    return result.get("result", {})

def fallback_message(token: str, chat_id: str, message: str) -> None:
    telegram(token, "sendMessage", {
        "chat_id": chat_id,
        "text": (
            "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b>\n"
            "<i>Bollettino ufficiale dell'Unità anti-procrastinazione</i>\n\n"
            f"{message}\n\n"
            "Il widget non è disponibile in questo client. Il dossier classico resta operativo."
        ),
        "parse_mode": "HTML",
        "reply_markup": {
            "inline_keyboard": [
                [{"text": "🛒 BASTA RINVII — ACQUISTA", "url": PRODUCT_URL}],
                [{"text": "🕵️ APRI LA MISSIONE INTERATTIVA", "web_app": {"url": APP_URL}}],
            ]
        },
    })

def main() -> int:
    now = datetime.now(ROME)
    force = os.getenv("FORCE_SEND", "").lower() == "true"
    if not force and now.hour != 11:
        print(f"Skip: local time is {now:%H:%M} Europe/Rome, not 11:00.")
        return 0

    token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat_id = os.getenv("TELEGRAM_CHAT_ID")
    if not token or not chat_id:
        print("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID GitHub Actions secret.", file=sys.stderr)
        return 1

    message = MESSAGES[now.timetuple().tm_yday % len(MESSAGES)]
    try:
        telegram(token, "sendWidget", {
            "chat_id": chat_id,
            "html": WIDGET_HTML,
            "height": 330,
            "chat_data": json.dumps({"delays": 0, "completed": False}),
            "allow_queries": True,
            "caption": (
                "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b>\n"
                "<i>Bollettino dell'Unità anti-procrastinazione</i>\n\n"
                f"{message}"
            ),
            "parse_mode": "HTML",
        })
        print(f"Interactive mission widget sent at {now:%Y-%m-%d %H:%M %Z}.")
    except (urllib.error.URLError, TimeoutError, ValueError, RuntimeError) as exc:
        print(f"HTML widget send failed; using classic message fallback: {exc}", file=sys.stderr)
        try:
            fallback_message(token, chat_id, message)
            print("Classic reminder sent successfully.")
        except (urllib.error.URLError, TimeoutError, ValueError, RuntimeError) as fallback_exc:
            print(f"Could not send Telegram reminder: {fallback_exc}", file=sys.stderr)
            return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
