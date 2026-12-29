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

    text = (
        "🔔 <b>Promemoria quotidiano</b>\n\n"
        "Non dimenticare di acquistare <b>Windows 11 Pro</b>!\n"
        "Completa l'acquisto tramite il Microsoft Store ufficiale."
    )
    payload = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
        "reply_markup": {
            "inline_keyboard": [
                [{"text": "🛒 ACQUISTA ORA — MICROSOFT STORE", "url": PRODUCT_URL}],
                [{"text": "📱 Apri il promemoria", "url": APP_URL}],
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
        print(f"Reminder sent successfully at {now:%Y-%m-%d %H:%M %Z}.")
        return 0
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        print(f"Could not send Telegram reminder: {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    raise SystemExit(main())