(() => {
  const intro = document.getElementById("intro-screen");
  const introPercent = document.getElementById("intro-percent");
  if (intro) {
    const started = Date.now();
    const duration = 1900;
    const tick = () => {
      const percent = Math.min(100, Math.floor(((Date.now() - started) / duration) * 100));
      if (introPercent) introPercent.textContent = String(percent).padStart(2, "0") + "%";
      if (percent >= 100) {
        window.setTimeout(() => intro.classList.add("is-hidden"), 180);
      } else {
        window.requestAnimationFrame(tick);
      }
    };
    window.requestAnimationFrame(tick);
    intro.addEventListener("click", () => intro.classList.add("is-hidden"), { once: true });
  }

  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#050505");
    tg.setBackgroundColor?.("#050505");
  }

  const quips = [
    "Gli esperti confermano: rimandare l'acquisto non installa Windows da solo.",
    "Ultim'ora: Windows 11 Pro è ancora disponibile. Anche la tua capacità di rimandare.",
    "Non vogliamo metterti fretta. Però sono passati abbastanza caffè.",
    "La pratica è sulla scrivania da un po'. La scrivania chiede aggiornamenti.",
    "Un piccolo clic per te, un grande passo per la produttività. O almeno per questa storia.",
    "Il reparto pazienza comunica: nessuna novità. Il reparto ironia è operativo.",
    "Puoi continuare a pensarci. Oppure risolvere la questione in meno tempo di una pausa caffè.",
    "Windows 11 Pro non busserà alla porta. Abbiamo controllato.",
    "Il mistero del secolo: perché è ancora da comprare? La soluzione è sorprendentemente semplice.",
    "Non è un ultimatum. È un promemoria con una certa personalità.",
    "La procrastinazione è un'arte. Ma oggi potresti dedicarti a un hobby diverso.",
    "Il tuo futuro Windows ti manda un saluto. E un link."
  ];
  const reactions = [
    "Richiesta di rinvio approvata. Il reparto delusione è stato informato.",
    "Un altro rinvio? La tua costanza merita un riconoscimento. Non questo, però.",
    "Il calendario ha chiesto di essere escluso da questa conversazione.",
    "Operazione posticipata. La sorpresa è che siamo sorpresi.",
    "Annotato: l'agente continua a negoziare con un pulsante."
  ];
  const dayNumber = Math.floor(Date.now() / 86400000);
  const quip = document.getElementById("daily-quip");
  if (quip) quip.textContent = quips[dayNumber % quips.length];

  const buy = document.getElementById("buy");
  buy?.addEventListener("click", () => tg?.HapticFeedback?.impactOccurred("light"));

  const status = document.querySelector(".case-status");
  const statusText = status?.lastChild;
  const progressValue = document.getElementById("progress-value");
  const progressBar = document.getElementById("progress-bar");
  const message = document.getElementById("interaction-message");
  const deferButton = document.getElementById("defer-button");
  const completeButton = document.getElementById("complete-button");
  const storageKey = "windows11pro-mission-v1";
  let state = { delays: 0, completed: false };

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && typeof saved.delays === "number") state = { ...state, ...saved };
  } catch (_) {}

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) {}
  }

  function render() {
    const progress = state.completed ? 100 : Math.min(100, 1 + state.delays * 5);
    if (progressValue) progressValue.textContent = progress + "%";
    if (progressBar) progressBar.style.width = progress + "%";
    if (status) {
      status.classList.toggle("completed", state.completed);
      status.innerHTML = state.completed
        ? '<span class="status-dot"></span> MISSIONE COMPLETATA'
        : '<span class="status-dot"></span> MISSIONE NON ANCORA COMPIUTA';
    }
    if (message) {
      message.textContent = state.completed
        ? "Operazione conclusa su questo dispositivo. L'agente può finalmente tornare alla vita civile."
        : state.delays
          ? "Rinvii registrati: " + state.delays + ". La direzione ha smesso di fingere stupore."
          : "Agente, la situazione è stabile. Purtroppo.";
    }
    if (deferButton) deferButton.disabled = state.completed;
    if (completeButton) completeButton.disabled = state.completed;
    if (completeButton && state.completed) completeButton.textContent = "🏆 OPERAZIONE CHIUSA";
  }

  deferButton?.addEventListener("click", () => {
    if (state.completed) return;
    state.delays += 1;
    save();
    render();
    if (message) message.textContent = reactions[(state.delays - 1) % reactions.length];
    tg?.HapticFeedback?.notificationOccurred("warning");
  });

  completeButton?.addEventListener("click", () => {
    if (state.completed) return;
    if (!window.confirm("Confermi che Windows 11 Pro è stato acquistato? Il reparto festeggiamenti è pronto.")) return;
    state.completed = true;
    save();
    render();
    tg?.HapticFeedback?.notificationOccurred("success");
  });

  render();
})();