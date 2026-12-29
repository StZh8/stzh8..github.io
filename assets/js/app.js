(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.("#0b1429");
    tg.setBackgroundColor?.("#080d1b");
  }
  const buy = document.getElementById("buy");
  buy?.addEventListener("click", () => {
    if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
  });
})();