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