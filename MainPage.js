/* ==========================================================
  GARDEN LOGIC PUZZLE - JAVASCRIPT
   ========================================================== */
   
// Senarai nama dan kedudukan taman sebenar berdasarkan clues.
const people = [
  { name: "Hakim", position: 1 },
  { name: "Ahmad", position: 2 },
  { name: "Abu", position: 3 },
  { name: "Zikri", position: 4 },
  { name: "Lukman", position: 5 }
];

// Kategori dan 12 jenis tanaman daripada soalan asal.
const plantGroups = {
  "Fruits": ["Banana", "Rambutan", "Mango", "Papaya"],
  "Vegetables": ["Mustard greens", "Pegaga", "Wild betel leaf", "Okra"],
  "Flowers": ["Rose", "Hibiscus", "Jasmine", "Frangipani"]
};

const allPlants = Object.values(plantGroups).flat();

// Dua susunan tanaman Abu yang memenuhi 21 clues.
const acceptedSolutions = [
  {
    Hakim: ["Banana", "Rambutan", "Mango", "Hibiscus"],
    Ahmad: ["Mustard greens", "Pegaga", "Wild betel leaf", "Okra"],
    Abu: ["Mustard greens", "Wild betel leaf", "Okra", "Papaya"],
    Zikri: ["Rose", "Jasmine", "Frangipani", "Wild betel leaf"],
    Lukman: ["Banana", "Papaya", "Frangipani", "Wild betel leaf"]
  },
  {
    Hakim: ["Banana", "Rambutan", "Mango", "Hibiscus"],
    Ahmad: ["Mustard greens", "Pegaga", "Wild betel leaf", "Okra"],
    Abu: ["Pegaga", "Wild betel leaf", "Okra", "Papaya"],
    Zikri: ["Rose", "Jasmine", "Frangipani", "Wild betel leaf"],
    Lukman: ["Banana", "Papaya", "Frangipani", "Wild betel leaf"]
  }
];

// Simpan status hint untuk setiap nama.
const hintUsed = {};
let gameSubmitted = false;

// Rujukan kepada elemen HTML.
const peopleSections = document.getElementById("peopleSections");
const progressText = document.getElementById("progressText");
const finalResults = document.getElementById("finalResults");

// Tukar item bottom navigation mengikut bahagian yang sedang dilihat.
const appNavItems = document.querySelectorAll(".app-nav-item[href^='#']");
appNavItems.forEach(item => {
  item.addEventListener("click", () => {
    appNavItems.forEach(navItem => navItem.classList.remove("active"));
    item.classList.add("active");
  });
});

// Bina satu pilihan dropdown.
function createOptions(items, placeholder) {
  return `
    <option value="">${placeholder}</option>
    ${items.map(item => `<option value="${item}">${item}</option>`).join("")}
  `;
}

// Pecahkan nama kepada span huruf untuk animasi.
function splitLetters(name) {
  return name.split("").map(char =>
    `<span class="letters">${char}</span>`
  ).join("");
}

// Jalankan animasi fall + hover untuk nama dalam satu card.
function animateNameInCard(card) {
  const letters = card.querySelectorAll(".letters");

  letters.forEach(letter => {
    letter.classList.add("fall");
    setTimeout(() => letter.classList.remove("fall"), 3000);

    letter.addEventListener("mouseover", () => {
      if (letter.classList.contains("fall")) return;
      letter.classList.add("hover");
      setTimeout(() => letter.classList.remove("hover"), 800);
    });
  });
}

// Bina lima section nama secara automatik.
function renderPeopleSections() {
  peopleSections.innerHTML = "";

  people.forEach(person => {
    hintUsed[person.name] = false;

    const card = document.createElement("article");
    card.className = "person-card";
    card.id = `card-${person.name}`;

    card.innerHTML = `
      <div class="person-top">
        <h3>🌿 ${splitLetters(person.name)}</h3>
        <span class="person-label">PERSON / GARDEN</span>
      </div>

      <label class="field-label" for="position-${person.name}">
        1. Garden Position
      </label>
      <select id="position-${person.name}" class="answer-field">
        ${createOptions(["1", "2", "3", "4", "5"], "-- Select position --")}
      </select>

      <div class="plant-fields">
        ${[1, 2, 3, 4].map(number => `
          <div>
            <label class="field-label" for="plant-${person.name}-${number}">
              ${number + 1}. Plant ${number}
            </label>
            <select id="plant-${person.name}-${number}" class="answer-field">
              ${createOptions(allPlants, "-- Select plant --")}
            </select>
          </div>
        `).join("")}
      </div>

      <div class="hint-row">
        <span class="hint-message" id="hint-message-${person.name}">
          Hint has not been used yet.
        </span>
        <button class="button button--pandora" id="hint-${person.name}" type="button">
          <span>Check Hint (1 time)</span>
        </button>
      </div>
      <div id="hint-result-${person.name}"></div>
    `;

    peopleSections.appendChild(card);

    animateNameInCard(card);

    card.querySelectorAll("select").forEach(select => {
      select.addEventListener("change", updateProgress);
    });

    document.getElementById(`hint-${person.name}`)
      .addEventListener("click", () => checkHint(person.name));
  });
}

// Ambil semua jawapan yang dimasukkan untuk satu nama.
function getPlayerAnswer(name) {
  const position = document.getElementById(`position-${name}`).value;

  const plants = [1, 2, 3, 4].map(number =>
    document.getElementById(`plant-${name}-${number}`).value
  );

  return { position, plants };
}

// Pastikan semua 5 medan bagi satu nama sudah diisi.
function isPersonComplete(name) {
  const answer = getPlayerAnswer(name);
  return answer.position !== "" && answer.plants.every(plant => plant !== "");
}

// Kira jumlah medan yang betul untuk satu nama.
function countCorrectForPerson(name, solution) {
  const answer = getPlayerAnswer(name);
  let correct = 0;

  if (answer.position === String(
    people.find(person => person.name === name).position
  )) {
    correct++;
  }

  const expectedPlants = solution[name];
  const usedPlants = [];

  answer.plants.forEach(plant => {
    if (plant !== "" && expectedPlants.includes(plant) &&
        !usedPlants.includes(plant)) {
      correct++;
      usedPlants.push(plant);
    }
  });

  return correct;
}

// Pilih susunan jawapan yang paling hampir dengan input pemain.
function findBestSolutionForPerson(name) {
  let bestSolution = acceptedSolutions[0];
  let bestScore = -1;

  acceptedSolutions.forEach(solution => {
    const score = countCorrectForPerson(name, solution);
    if (score > bestScore) {
      bestScore = score;
      bestSolution = solution;
    }
  });

  return bestSolution;
}

// Check Hint: tunjuk jumlah betul sahaja.
function checkHint(name) {
  if (gameSubmitted) return;
  if (hintUsed[name]) return;

  if (!isPersonComplete(name)) {
    alert(`Please complete all 5 answers before checking the hint for ${name}.`);
    return;
  }

  const bestSolution = findBestSolutionForPerson(name);
  const score = countCorrectForPerson(name, bestSolution);

  hintUsed[name] = true;

  document.getElementById(`hint-message-${name}`).textContent =
    "Hint has been use.";

  document.getElementById(`hint-${name}`).disabled = true;

  document.getElementById(`hint-result-${name}`).innerHTML = `
    <div class="hint-result">
      <strong>${score} / 5</strong><br>
       the correct answer for ${name}.<br>
      <small>The hint does not indicate whether the answer is correct or incorrect.</small>
    </div>
  `;
}

// Kira jumlah ruangan yang sudah diisi pada semua section.
function updateProgress() {
  let completed = 0;

  people.forEach(person => {
    const answer = getPlayerAnswer(person.name);
    if (answer.position !== "") completed++;

    answer.plants.forEach(plant => {
      if (plant !== "") completed++;
    });
  });

  progressText.textContent = `${completed} / 25 fields completed`;
}

// Kira jumlah betul bagi satu susunan jawapan penuh.
function countTotalScore(solution) {
  return people.reduce((total, person) => {
    return total + countCorrectForPerson(person.name, solution);
  }, 0);
}

// Cari satu susunan yang paling hampir dengan semua jawapan pemain.
function findBestOverallSolution() {
  let bestSolution = acceptedSolutions[0];
  let bestScore = -1;

  acceptedSolutions.forEach(solution => {
    const score = countTotalScore(solution);
    if (score > bestScore) {
      bestScore = score;
      bestSolution = solution;
    }
  });

  return bestSolution;
}

// Paparkan status betul/salah bagi satu medan.
function resultItem(label, value, isCorrect) {
  const status = isCorrect ? "✓ Correct" : "✗ Wrong";

  return `
    <div class="result-item ${isCorrect ? "correct" : "wrong"}">
      <span>${label} — ${status}</span>
      ${value || "No answer"}
    </div>
  `;
}

// Semak semua jawapan dan kunci input selepas submit.
function submitAllAnswers() {
  if (gameSubmitted) return;

  const incompleteNames = people
    .filter(person => !isPersonComplete(person.name))
    .map(person => person.name);

  if (incompleteNames.length > 0) {
    alert(
      "Please complete all 5 fields for each name first. Incomplete: " +
      incompleteNames.join(", ")
    );
    return;
  }

  const bestSolution = findBestOverallSolution();
  const totalScore = countTotalScore(bestSolution);
  const maxScore = people.length * 5;

  let resultHTML = "";

  if (totalScore === maxScore) {
    resultHTML += `
      <div class="result-banner win">
        <h2>🎉 Congratulations! You Win!</h2>
        All answers are correct. Score: ${totalScore} / ${maxScore}.
      </div>
    `;
  } else {
    resultHTML += `
      <div class="result-banner incomplete">
        <h2>Keep Trying!</h2>
        Markah: ${totalScore} / ${maxScore}. Check the section marked in red.
      </div>
    `;
  }

  people.forEach(person => {
    const name = person.name;
    const answer = getPlayerAnswer(name);
    const expectedPosition = String(person.position);
    const positionCorrect = answer.position === expectedPosition;

    const expectedPlants = bestSolution[name];
    const usedPlants = [];

    let correctCount = positionCorrect ? 1 : 0;

    let itemsHTML = resultItem(
      "Garden position",
      `Position ${answer.position}`,
      positionCorrect
    );

    answer.plants.forEach((plant, index) => {
      const isCorrect = expectedPlants.includes(plant) &&
                        !usedPlants.includes(plant);

      if (isCorrect) {
        usedPlants.push(plant);
        correctCount++;
      }

      itemsHTML += resultItem(`Plant ${index + 1}`, plant, isCorrect);
    });

    resultHTML += `
      <div class="result-person">
        <h3>${name} — ${correctCount} / 5 correct</h3>
        <div class="result-items">${itemsHTML}</div>
        <div class="score-line">
          Correct answers: ${correctCount} out of 5 fields.
        </div>
      </div>
    `;
  });

  finalResults.innerHTML = resultHTML;

  // ✅ Panggil popup di sini — totalScore & maxScore wujud dalam skop ini
  showResultPopup(totalScore, maxScore);

  // Kunci semua dropdown dan butang selepas jawapan akhir dihantar.
  gameSubmitted = true;

  document.querySelectorAll(".answer-field").forEach(field => {
    field.disabled = true;
  });

  document.querySelectorAll(".btn-hint").forEach(button => {
    button.disabled = true;
  });

  document.getElementById("submitAllBtn").disabled = true;
}

// Reset semua jawapan dan mulakan semula game.
function resetGame() {
  const confirmReset = confirm("Reset all answers and start over?");
  if (!confirmReset) return;

  gameSubmitted = false;
  finalResults.innerHTML = "";
  renderPeopleSections();
  updateProgress();

  document.getElementById("submitAllBtn").disabled = false;
}

// Sambungkan butang utama.
document.getElementById("submitAllBtn")
  .addEventListener("click", submitAllAnswers);

document.getElementById("resetBtn")
  .addEventListener("click", resetGame);

// Mula bina paparan game apabila halaman dibuka.
renderPeopleSections();
updateProgress();

// ===== Lagu background =====
const bgMusic = document.getElementById("bgMusic");
if (bgMusic) {
  bgMusic.volume = 0.4;
  bgMusic.play().catch(() => {
    const startAudio = () => {
      bgMusic.play();
      document.removeEventListener("click", startAudio);
      document.removeEventListener("keydown", startAudio);
    };
    document.addEventListener("click", startAudio);
    document.addEventListener("keydown", startAudio);
  });
}

// ===== Popup keputusan ikut markah =====
function showResultPopup(score, maxScore) {
  const playerName = localStorage.getItem("playerName") || "Player";
  const percentage = (score / maxScore) * 100;

  let designClass, title, message, emoji;

  if (percentage < 10) {
    designClass = "popup-low";
    title = "Keep Trying!";
    emoji = "🌱";
    message = "Don't give up! Review the clues and try again.";
  } else if (percentage < 18) {
    designClass = "popup-mid";
    title = "Good Effort!";
    emoji = "🌿";
    message = "You're getting there! A little more practice will help.";
  } else {
    designClass = "popup-high";
    title = "Excellent Work!";
    emoji = "🌳";
    message = "Amazing! You've mastered the garden logic puzzle!";
  }

  document.getElementById("resultPopup")?.remove();

  const popup = document.createElement("div");
  popup.id = "resultPopup";
  popup.className = `popup-overlay ${designClass}`;
  popup.innerHTML = `
    <div class="popup-box">
      <div class="popup-emoji">${emoji}</div>
      <h2>${title}</h2>
      <p class="popup-name">Well done, <strong>${playerName}</strong>!</p>
      <p class="popup-score">${score} / ${maxScore}</p>
      <p class="popup-percent">${percentage.toFixed(1)}%</p>
      <p class="popup-message">${message}</p>
      <button class="popup-close">Close</button>
    </div>
  `;

  document.body.appendChild(popup);

  popup.querySelector(".popup-close").addEventListener("click", () => {
    popup.remove();
  });

  popup.addEventListener("click", (e) => {
    if (e.target === popup) popup.remove();
  });
}
