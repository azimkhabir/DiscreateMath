// Load AFTER MainPage.js
// Popup images: keep them in the same folder as your HTML

const SOUNDS = {
  hintLow:  "meme-violin-sad-violin.mp3",
  hintMid:  "shocked-sound-effect.mp3",
  hintHigh: "duck-toy-sound.mp3",
  endLow:   "dun-dun-dun-sound-effect-brass_8nFBccR.mp3",
  endMid:   "aura-of-letter-t.mp3",
  endHigh:  "tunak-tunak-tun-indian-meme-song.mp3"
};

let currentSfx = null;

function stopSfx() {
  if (currentSfx) currentSfx.pause();
  currentSfx = null;
  if (bgMusic) bgMusic.volume = 0.4;
}

function playSfx(file) {
  stopSfx();
  const sfx = new Audio(file);
  currentSfx = sfx;
  if (bgMusic) bgMusic.volume = 0.08; // lower background music
  sfx.onended = () => { if (currentSfx === sfx) stopSfx(); };
  sfx.play().catch(() => console.warn("Cannot play:", file));
}

// Emoji burst from a point on the screen
function burst(x, y, icons, count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "burst";
    p.textContent = icons[i % icons.length];
    const angle = (Math.PI * 2 * i) / count;
    const distance = 70 + Math.random() * 80;
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.setProperty("--x", Math.cos(angle) * distance + "px");
    p.style.setProperty("--y", Math.sin(angle) * distance + "px");
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }
}

// ===== Hint: sound + animated reveal =====
const originalCheckHint = checkHint;
checkHint = function (name) {
  const usedBefore = hintUsed[name];
  originalCheckHint(name);
  if (usedBefore || !hintUsed[name]) return; // nothing new happened

  const score = countCorrectForPerson(name, findBestSolutionForPerson(name));
  const mood = score <= 2 ? "low" : score === 3 ? "mid" : "high";
  const info = {
    low:  { icon: "🥀", text: "Your garden is wilting...", sound: SOUNDS.hintLow },
    mid:  { icon: "😲", text: "Whoa, something is sprouting!", sound: SOUNDS.hintMid },
    high: { icon: "🌻", text: "Your garden is blooming!", sound: SOUNDS.hintHigh }
  }[mood];

  playSfx(info.sound);

  const flowers = [1, 2, 3, 4, 5].map(i =>
    `<span style="--d:${i * 0.15}s">${i <= score ? "🌸" : "🟤"}</span>`
  ).join("");

  document.getElementById(`hint-result-${name}`).innerHTML = `
    <div class="hint-reveal ${mood}">
      <div class="hint-icon">${info.icon}</div>
      <strong>${score} / 5 correct</strong>
      <div class="hint-flowers">${flowers}</div>
      <p>${info.text}</p>
    </div>`;

  const box = document.getElementById(`hint-${name}`).getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 2,
        mood === "low" ? ["🍂", "💧"] : ["🍃", "🌸", "✨"], 14);
};

// ===== Final popup: sound + new design =====
showResultPopup = function (score, maxScore) {
  const tier = score < 10
    ? { cls: "low",  title: "Keep trying!",    icon: "🌱", sound: SOUNDS.endLow, image: "pop.gif",
        msg: "Review the clues and plant again." }
    : score <= 20
    ? { cls: "mid",  title: "Good effort!",    icon: "🌿", sound: SOUNDS.endMid, image: "pop1.gif",
        msg: "Your garden is growing nicely." }
    : { cls: "high", title: "Excellent work!", icon: "🏆", sound: SOUNDS.endHigh, image: "pop2.gif",
        msg: "You are a true garden master!" };

  // user photo if inserted, otherwise the score image
  const photo = localStorage.getItem("playerPhoto") || tier.image;

  playSfx(tier.sound);
  document.querySelectorAll(".button--pandora").forEach(b => b.disabled = true);
  document.getElementById("resultPopup")?.remove();

  const popup = document.createElement("div");
  popup.id = "resultPopup";
  popup.className = `popup-overlay wow ${tier.cls}`;
  popup.innerHTML = `
    <div class="wow-box" role="dialog" aria-modal="true">
      <div class="wow-medal">
        <div class="wow-rays"></div>
        <div class="wow-photo">
          <span>${tier.icon}</span>
          <img src="${photo}" alt="" onerror="this.remove()">
        </div>
      </div>
      <h2>${tier.title}</h2>
      <p class="wow-name"></p>
      <p class="wow-score"><b>0</b> / ${maxScore}</p>
      <div class="wow-bar"><i></i></div>
      <p>${tier.msg}</p>
      <button class="wow-close" type="button">See my answers</button>
    </div>`;
  document.body.appendChild(popup);

  popup.querySelector(".wow-name").textContent =
    "Well done, " + (localStorage.getItem("playerName") || "Player") + "!";

  // Count up the score and fill the bar
  const number = popup.querySelector(".wow-score b");
  let n = 0;
  const timer = setInterval(() => {
    number.textContent = n;
    if (n++ >= score) clearInterval(timer);
  }, 50);
  setTimeout(() => popup.querySelector(".wow-bar i").style.width =
    (score / maxScore) * 100 + "%", 100);

  if (tier.cls !== "low") {
    burst(innerWidth / 2, innerHeight / 3, ["🌸", "✨", "🍃", "🎉"], 28);
  }

  const close = () => { stopSfx(); popup.remove(); };
  popup.querySelector(".wow-close").onclick = close;
  popup.onclick = e => { if (e.target === popup) close(); };
};

document.getElementById("resetBtn").addEventListener("click", stopSfx);

// ===== Reset popup with eraser =====
const resetButton = document.getElementById("resetBtn");
resetButton.removeEventListener("click", resetGame);

function clearGame() {
  gameSubmitted = false;
  finalResults.innerHTML = "";
  renderPeopleSections();
  updateProgress();
  document.getElementById("submitAllBtn").disabled = false;
  localStorage.removeItem("playerPhoto"); // buang gambar user
  localStorage.removeItem("playerName");
  
}

resetButton.addEventListener("click", () => {
  const modal = document.createElement("div");
  modal.className = "reset-overlay";
  modal.innerHTML = `
    <div class="reset-box" role="dialog" aria-modal="true">
      <div class="reset-icon">🧽</div>
      <h2>Erase your garden?</h2>
      <p>All answers and hints will be cleared.</p>
      <button type="button" class="reset-no">Keep my answers</button>
      <button type="button" class="reset-yes">Erase all</button>
    </div>`;
  document.body.appendChild(modal);
  modal.querySelector(".reset-no").onclick = () => modal.remove();
  modal.querySelector(".reset-yes").onclick = () => { modal.remove(); runEraser(); };
});

function runEraser() {
  const screen = document.createElement("div");
  screen.className = "eraser-screen";
  screen.innerHTML = `<div class="eraser-wipe"></div><div class="eraser">ERASER</div>`;
  document.body.appendChild(screen);
  const eraser = screen.querySelector(".eraser");

  const crumbs = setInterval(() => {
    const box = eraser.getBoundingClientRect();
    const crumb = document.createElement("i");
    crumb.className = "crumb";
    crumb.style.left = box.left + Math.random() * box.width + "px";
    crumb.style.top = box.bottom + "px";
    screen.appendChild(crumb);
  }, 40);

  setTimeout(() => {
    clearInterval(crumbs);
    clearGame();
    screen.innerHTML = `<div class="clean-msg">✨ All clean! ✨</div>`;
    screen.classList.add("done");
  }, 2400);

  setTimeout(() => screen.remove(), 3600);
}
// ===== Butang Exit =====
document.getElementById("exitBtn").addEventListener("click", () => {
  const modal = document.createElement("div");
  modal.className = "reset-overlay";
  modal.innerHTML = `
    <div class="reset-box" role="dialog" aria-modal="true">
      <div class="reset-icon">🚪</div>
      <h2>Leave the garden?</h2>
      <p>Your answers will be lost.</p>
      <button type="button" class="reset-no">Stay</button>
      <button type="button" class="reset-yes">Exit</button>
    </div>`;
  document.body.appendChild(modal);

  modal.querySelector(".reset-no").onclick = () => modal.remove();
  modal.querySelector(".reset-yes").onclick = () => {
    modal.remove();
    runExit();
  };
});

function runExit() {
  const name = localStorage.getItem("playerName") || "Player";
  stopSfx();
  if (bgMusic) bgMusic.pause();

  const screen = document.createElement("div");
  screen.className = "exit-screen";
  screen.innerHTML = `
    <div class="bye-hand">👋</div>
    <h2></h2>
    <div class="door-scene">
      <div class="door-frame">
        <div class="door"></div>
      </div>
      <div class="walker">🚶</div>
    </div>
    <p>See you again in the garden 🌷</p>`;
  screen.querySelector("h2").textContent = `Bye bye, ${name}!`;
  document.body.appendChild(screen);
   localStorage.removeItem("playerPhoto"); // buang gambar user
  localStorage.removeItem("playerName");

  setTimeout(() => screen.classList.add("leave"), 3200);
  setTimeout(() => {
    localStorage.removeItem("playerPhoto");
    localStorage.removeItem("playerName");
    window.location.replace("login.html");
  }, 4000);
}

// ===== Bar kecil bila scroll =====
const hero = document.querySelector(".hero");
const topBar = document.createElement("div");
topBar.className = "top-bar";
topBar.textContent = "🌱 Garden Logic Puzzle 🌱";
document.body.appendChild(topBar);

window.addEventListener("scroll", () => {
  topBar.classList.toggle("show", hero.getBoundingClientRect().bottom < 0);
}, { passive: true });

// ===== Notifikasi selepas login =====
if (localStorage.getItem("showNotice") === "yes") {
  localStorage.removeItem("showNotice"); // keluar sekali sahaja

  const notice = document.createElement("div");
  notice.className = "reset-overlay";
  notice.innerHTML = `
    <div class="reset-box" role="dialog" aria-modal="true">
      <div class="reset-icon">📜</div>
      <h2>Welcome!</h2>
      <p>Please open the 21 clues to answer the game.</p>
      <button type="button" class="reset-yes">Open 21 Clues</button>
    </div>`;
  document.body.appendChild(notice);

  notice.querySelector("button").onclick = () => {
    notice.remove();
    const clues = document.querySelector(".clues-panel details");
    clues.open = true; // buka senarai clues
    clues.scrollIntoView({ behavior: "smooth" });
  };
}
