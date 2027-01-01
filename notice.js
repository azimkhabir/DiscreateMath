(function () {
  const style = document.createElement("style");
  style.textContent = `
    .clue-toast { position: fixed; top: 16px; right: 16px; left: 16px; max-width: 360px;
      margin-left: auto; z-index: 30000; overflow: hidden; cursor: pointer;
      background: #fff; color: #1d2b25; border: 3px solid #176b4d; border-radius: 14px;
      padding: 14px 48px 18px 16px; box-shadow: 0 10px 25px #0004;
      animation: toastIn 0.4s ease; }
    .clue-toast button { position: absolute; top: 8px; right: 8px; width: 32px; height: 32px;
      border: 0; border-radius: 50%; background: #a52d25; color: #fff; cursor: pointer; }
    .clue-toast i { position: absolute; left: 0; bottom: 0; height: 5px; width: 100%;
      background: #38d39f; animation: countdown 5s linear forwards; }
    @keyframes toastIn { from { transform: translateY(-150%); } }
    @keyframes countdown { to { width: 0; } }`;
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.className = "clue-toast";
  toast.setAttribute("role", "status");
  toast.innerHTML = `
    <strong>📜 Please open the 21 clues to answer the game.</strong><br>
    <small>Tap here to open</small>
    <button type="button" aria-label="Close">X</button>
    <i></i>`;
  document.body.appendChild(toast);

  const timer = setTimeout(() => toast.remove(), 5000);

  toast.addEventListener("click", e => {
    clearTimeout(timer);
    toast.remove();
    if (e.target.tagName === "BUTTON") return; // X: tutup sahaja
    const clues = document.querySelector(".clues-panel details");
    clues.open = true;
    clues.scrollIntoView({ behavior: "smooth" });
  });
})();