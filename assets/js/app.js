(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0c1424");
    tg.setBackgroundColor?.("#090d18");
  }

  // Una battuta diversa ogni giorno, senza bisogno di aggiornare il sito.
  const quips = [
    "Gli esperti confermano: rimandare l'acquisto non installa Windows da solo.",
    "Ultim'ora: Windows 11 Pro è ancora disponibile. Anche la tua capacità di rimandare, a quanto pare.",
    "Non vogliamo metterti fretta. Però sono passati abbastanza caffè.",
    "La pratica è sulla scrivania da un po'. La scrivania chiede aggiornamenti.",
    "Un piccolo clic per te, un grande passo per la produttività. O almeno per questa storia.",
    "Il reparto pazienza comunica: nessuna novità. Il reparto ironia, invece, è operativo.",
    "Puoi continuare a pensarci. Oppure puoi risolvere la questione in meno tempo di una pausa caffè.",
    "Windows 11 Pro non busserà alla porta. Abbiamo controllato.",
    "Il mistero del secolo: perché è ancora da comprare? La soluzione è sorprendentemente semplice.",
    "Non è un ultimatum. È un promemoria con una certa personalità.",
    "La procrastinazione è un'arte. Ma oggi potresti dedicarti a un hobby diverso.",
    "Il tuo futuro Windows ti manda un saluto. E un link."
  ];

  const dayNumber = Math.floor(Date.now() / 86400000);
  const quip = document.getElementById("daily-quip");
  if (quip) quip.textContent = quips[dayNumber % quips.length];

  const buy = document.getElementById("buy");
  buy?.addEventListener("click", () => {
    if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
  });
})();