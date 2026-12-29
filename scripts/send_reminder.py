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
    text = (
        "🕵️ <b>OPERAZIONE WINDOWS 11 PRO</b>\n"
        "<i>Bollettino ufficiale dell'Unità anti-procrastinazione</i>\n\n"
        f"{message}\n\n"
        "La missione è ancora aperta. Il pulsante blu è lì per un motivo."
    )
    payload = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
        "reply_markup": {
            "inline_keyboard": [
                [{"text": "🛒 BASTA RINVII — ACQUISTA", "url": PRODUCT_URL}],
                [{"text": "🕵️ APRI LA MISSIONE INTERATTIVA", "web_app": {"url": APP_URL}}],
            ]
        },
        "disable_web_page_preview": False,
    }
    request = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendMessage",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            result = json.loads(response.read().decode("utf-8"))
        if not result.get("ok"):
            print(f"Telegram API error: {result}", file=sys.stderr)
            return 1
        print(f"Mission reminder sent successfully at {now:%Y-%m-%d %H:%M %Z}.")
        return 0
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        print(f"Could not send Telegram reminder: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    raise SystemExit(main())
