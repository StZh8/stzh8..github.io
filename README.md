# Promemoria Windows 11 Pro

Telegram Mini App statica in italiano, pubblicata con GitHub Pages, con promemoria Telegram giornaliero alle 11:00 (fuso orario Europe/Rome).

## Configurazione iniziale

1. In GitHub apri **Settings → Pages**.
2. In **Build and deployment**, seleziona **Deploy from a branch**.
3. Seleziona il branch `main` e la cartella `/ (root)`, quindi salva.
4. In **Settings → Secrets and variables → Actions → New repository secret**, crea:
   - `TELEGRAM_BOT_TOKEN`: token del bot Telegram.
   - `TELEGRAM_CHAT_ID`: ID della chat personale in cui inviare i promemoria.
5. Avvia il bot con `/start` almeno una volta prima del primo invio.
6. In **Actions**, abilita i workflow se GitHub lo richiede.

## Orario

GitHub Actions usa cron in UTC e non gestisce i fusi orari IANA. Il workflow viene eseguito alle 09:00 e alle 10:00 UTC; lo script controlla l'ora locale e invia un solo messaggio alle 11:00 in Italia, sia durante l'ora solare sia durante quella legale.

Gli orari pianificati di GitHub Actions possono subire ritardi; non sono un servizio di consegna con garanzia al minuto.

## Test

Da **Actions → Daily Windows 11 Pro reminder → Run workflow** puoi avviare un invio di prova. L'esecuzione manuale invia subito un messaggio.

## Nota

La pagina Mini App è statica. Il pulsante di acquisto apre direttamente il prodotto sul Microsoft Store. Per interrompere automaticamente i promemoria tramite un pulsante nell'app servirà aggiungere un endpoint sicuro o un flusso bot che salvi lo stato di acquisto.
## Telegram HTML Widget

Il bot usa `sendWidget` (Bot API 10.4) per mostrare il pannello **CENTRO DI COMANDO** direttamente nella chat privata. I pulsanti inviano `widget_query`; il Worker risponde con `answerWidgetQuery` e aggiorna i dati del singolo messaggio con `editMessageWidgetData`.

- `/start` invia il widget; `/widget` ne invia una nuova istanza.
- `RIMANDA ANCORA` aggiorna il contatore nel widget.
- `MISSIONE COMPIUTA` richiede una seconda conferma e marca quel widget come completato.
- Se Telegram rifiuta l'invio del widget via API, il bot ripiega sul messaggio con i pulsanti Mini App e Microsoft Store. La compatibilità di visualizzazione dipende anche dalla versione del client Telegram.
- I widget sono attualmente inviati in chat private; Telegram protegge automaticamente il loro contenuto da inoltro.

**Limite attuale:** lo stato viene salvato nei dati del singolo messaggio-widget. Non è ancora uno stato globale condiviso tra tutte le notifiche; quindi completare una missione in un widget non interrompe automaticamente i promemoria dei giorni successivi. La Mini App mantiene ancora il proprio stato locale.
