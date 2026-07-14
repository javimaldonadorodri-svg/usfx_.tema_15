(function () {
  "use strict";

  /* =========================================================
     1. TOC scroll-spy + smooth active state
     ========================================================= */
  const tocLinks = Array.from(document.querySelectorAll("[data-toc]"));
  const sections = tocLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateActiveLink() {
    let currentId = null;
    const scrollPos = window.scrollY + 120;

    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });

    tocLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
    });
  }
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();

  /* =========================================================
     2. Botón volver arriba
     ========================================================= */
  const scrollTopBtn = document.getElementById("scrollTop");
  window.addEventListener(
    "scroll",
    () => {
      scrollTopBtn.classList.toggle("is-visible", window.scrollY > 600);
    },
    { passive: true }
  );
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* =========================================================
     3. Disco interactivo (hero): un giro, tres sistemas
     ========================================================= */
  const svg = document.getElementById("dialSvg");
  const knob = document.getElementById("handleKnob");
  const handleLine = document.getElementById("handleLine");
  const arcSex = document.getElementById("arcSex");
  const arcRad = document.getElementById("arcRad");
  const arcCent = document.getElementById("arcCent");
  const readSex = document.getElementById("readSex");
  const readRad = document.getElementById("readRad");
  const readCent = document.getElementById("readCent");

  const CX = 180, CY = 180;
  const R_SEX = 150, R_RAD = 128, R_CENT = 106;

  let angleDeg = 47; // ángulo inicial de demostración
  let dragging = false;

  function polar(cx, cy, r, deg) {
    // 0° arriba, sentido antihorario (positivo) como en la figura 15.3
    const rad = (deg - 90) * (Math.PI / 180);
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(r, deg) {
    if (deg <= 0.0001) return "";
    const start = polar(CX, CY, r, 0);
    const end = polar(CX, CY, r, deg);
    const largeArc = deg > 180 ? 1 : 0;
    // sentido antihorario visual = sweep 0 dado el sistema de coordenadas SVG (y invertido)
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  }

  function formatDMS(deg) {
    const d = Math.floor(deg);
    const mFloat = (deg - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    return `${d}° ${m}' ${s}''`;
  }

  function render() {
    const rad = angleDeg * (Math.PI / 180);
    const cent = angleDeg * (400 / 360);

    arcSex.setAttribute("d", describeArc(R_SEX, angleDeg));
    arcRad.setAttribute("d", describeArc(R_RAD, angleDeg));
    arcCent.setAttribute("d", describeArc(R_CENT, angleDeg));

    const knobPos = polar(CX, CY, R_SEX, angleDeg);
    knob.setAttribute("cx", knobPos.x);
    knob.setAttribute("cy", knobPos.y);
    handleLine.setAttribute("x2", knobPos.x);
    handleLine.setAttribute("y2", knobPos.y);

    readSex.textContent = formatDMS(angleDeg);
    readRad.textContent = `${rad.toFixed(3)} rad  (${(angleDeg / 180).toFixed(3)}π)`;
    readCent.innerHTML = `${cent.toFixed(2)}<sup>g</sup>`;
    knob.setAttribute("aria-valuenow", Math.round(angleDeg));
  }

  function angleFromPointer(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const scaleX = 360 / rect.width;
    const scaleY = 360 / rect.height;
    const x = (clientX - rect.left) * scaleX - CX;
    const y = (clientY - rect.top) * scaleY - CY;
    let deg = Math.atan2(y, x) * (180 / Math.PI) + 90;
    if (deg < 0) deg += 360;
    return deg;
  }

  function pointerDown(e) {
    dragging = true;
    knob.focus();
    e.preventDefault();
  }
  function pointerMove(e) {
    if (!dragging) return;
    const point = e.touches ? e.touches[0] : e;
    angleDeg = angleFromPointer(point.clientX, point.clientY);
    render();
  }
  function pointerUp() { dragging = false; }

  knob.addEventListener("mousedown", pointerDown);
  knob.addEventListener("touchstart", pointerDown, { passive: false });
  window.addEventListener("mousemove", pointerMove);
  window.addEventListener("touchmove", pointerMove, { passive: false });
  window.addEventListener("mouseup", pointerUp);
  window.addEventListener("touchend", pointerUp);

  knob.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      angleDeg = (angleDeg + 5) % 360;
      render();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      angleDeg = (angleDeg - 5 + 360) % 360;
      render();
    }
  });

  render();

  /* =========================================================
     4. Barra de progreso de lectura
     ========================================================= */
  const progressBar = document.createElement("div");
  progressBar.className = "progress-bar";
  document.body.appendChild(progressBar);

  function updateProgress() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY;
    const scrollHeight = doc.scrollHeight - doc.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = pct + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* =========================================================
     5. Animación de aparición al hacer scroll
     ========================================================= */
  const revealTargets = document.querySelectorAll(
    ".block, .sys-card, .figure, .examples, .mc-item, .exercise-list li, .sub"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }
})();
