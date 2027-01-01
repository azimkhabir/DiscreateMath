window.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const nameInput = $("nameInput"), skipPhoto = $("skipPhoto"),
        photoSection = $("photoSection"), fileInput = $("playerPhoto"),
        preview = $("preview"), cameraBox = $("cameraBox"), video = $("cameraVideo");
  let photoData = null;
  let stream = null;

  // 1. Input label animation
  document.querySelectorAll(".input").forEach(input => {
    const box = input.parentNode.parentNode;
    input.addEventListener("focus", () => box.classList.add("focus"));
    input.addEventListener("blur", () => {
      if (input.value === "") box.classList.remove("focus");
    });
  });

  // 2. Jumping "Welcome"
  const title = $("welcomeTitle");
  title.innerHTML = [..."Welcome"].map(c => `<span class="letters">${c}</span>`).join("");
  title.querySelectorAll(".letters").forEach((letter, i) => {
    letter.style.animationDelay = `${i * 0.1}s`;
    letter.classList.add("fall");
    setTimeout(() => letter.classList.remove("fall"), 3000 + i * 100);
    letter.addEventListener("mouseover", () => {
      if (letter.classList.contains("fall")) return;
      letter.classList.add("hover");
      setTimeout(() => letter.classList.remove("hover"), 800);
    });
  });

  // 3. Clear name when coming back
  window.addEventListener("pageshow", () => nameInput.value = "");

  // 4. Background music
  const music = $("bgMusic");
  music.volume = 0.4;
  music.play().catch(() => {
    const start = () => {
      music.play().catch(() => {});
      document.removeEventListener("click", start);
      document.removeEventListener("keydown", start);
    };
    document.addEventListener("click", start);
    document.addEventListener("keydown", start);
  });

  // 5. Photo: crop to a 300x300 square
  function usePhoto(source, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 300;
    const side = Math.min(width, height);
    canvas.getContext("2d").drawImage(source,
      (width - side) / 2, (height - side) / 2, side, side, 0, 0, 300, 300);
    photoData = canvas.toDataURL("image/jpeg", 0.85);
    preview.src = photoData;
    preview.classList.add("show");
  }

  function stopCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    cameraBox.classList.remove("show");
  }

  skipPhoto.addEventListener("change", () => {
    photoSection.style.display = skipPhoto.checked ? "none" : "flex";
    if (!skipPhoto.checked) return;
    stopCamera();
    photoData = null;
    fileInput.value = "";
    preview.removeAttribute("src");
    preview.classList.remove("show");
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      usePhoto(img, img.width, img.height);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => alert("Gambar tidak dapat dibaca. Sila pilih gambar lain.");
    img.src = URL.createObjectURL(file);
  });

  $("openCamera").addEventListener("click", async () => {
    stopCamera();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      video.srcObject = stream;
      cameraBox.classList.add("show");
    } catch (err) {
      alert("Tidak dapat akses kamera. Benarkan kamera atau guna pilih gambar.");
    }
  });

  $("captureBtn").addEventListener("click", () => {
    if (!video.videoWidth) return;
    usePhoto(video, video.videoWidth, video.videoHeight);
    stopCamera();
  });

  $("closeCamera").addEventListener("click", stopCamera);

  // 6. Save name and photo
  ("loginForm").addEventListener("submit", () => {
    localStorage.setItem("showNotice", "yes"); // tambah baris ini
    localStorage.setItem("playerName", nameInput.value.trim());
    if (photoData) localStorage.setItem("playerPhoto", photoData);
    else localStorage.removeItem("playerPhoto");
  });
});
