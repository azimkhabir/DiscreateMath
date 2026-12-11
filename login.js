// ===== Tunggu HTML siap sepenuhnya =====
window.addEventListener("DOMContentLoaded", () => {

	// ---------- 1. Animasi label input focus ----------
	const inputs = document.querySelectorAll(".input");

	function addcl() {
		this.parentNode.parentNode.classList.add("focus");
	}

	function remcl() {
		if (this.value === "") {
			this.parentNode.parentNode.classList.remove("focus");
		}
	}

	inputs.forEach(input => {
		input.addEventListener("focus", addcl);
		input.addEventListener("blur", remcl);
	});

	// ---------- 2. Animasi "Welcome" melompat ----------
	const welcomeTitle = document.getElementById("welcomeTitle");

	if (welcomeTitle) {
		function splitLetters(word) {
			return word.split("").map(char =>
				`<span class="letters">${char}</span>`
			).join("");
		}

		welcomeTitle.innerHTML = splitLetters("Welcome");

		const letters = welcomeTitle.querySelectorAll(".letters");

		letters.forEach((letter, index) => {
			letter.style.animationDelay = `${index * 0.1}s`;
			letter.classList.add("fall");
			setTimeout(() => letter.classList.remove("fall"), 3000 + index * 100);

			letter.addEventListener("mouseover", () => {
				if (letter.classList.contains("fall")) return;
				letter.classList.add("hover");
				setTimeout(() => letter.classList.remove("hover"), 800);
			});
		});
	}

	// ---------- 3. Clear input bila back dari bfcache ----------
	const nameInput = document.getElementById("nameInput");

	window.addEventListener("pageshow", () => {
		if (nameInput) nameInput.value = "";
	});

	// ---------- 4. Audio autoplay + fallback ----------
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

	// ---------- 5. Simpan nama ke localStorage bila submit ----------
	const loginForm = document.getElementById("loginForm");

	if (loginForm && nameInput) {
		loginForm.addEventListener("submit", () => {
			const name = nameInput.value.trim();
			if (name) localStorage.setItem("playerName", name);
		});
	}
});