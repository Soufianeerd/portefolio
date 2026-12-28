/* Joue chaque scène une fois à l'arrivée, puis à la demande. Mouvement réduit : la dernière étape reste affichée. */
(function () {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-scene]").forEach((s) => {
    if (calm) return;
    const N = +s.dataset.scene, b = s.querySelector("[data-rejouer]"); let t = [];
    const zero = () => { t.forEach(clearTimeout); t = []; s.classList.add("net"); for (let i = 1; i <= N; i++) s.classList.remove("p" + i); void s.offsetWidth; s.classList.remove("net"); };
    const joue = () => { zero(); for (let i = 1; i <= N; i++) t.push(setTimeout(() => s.classList.add("p" + i), 700 + (i - 1) * 1250)); };
    zero(); b.hidden = false; b.addEventListener("click", joue);
    new IntersectionObserver((L, io) => { if (L[0].isIntersecting) { io.disconnect(); joue(); } }, { threshold: .35 }).observe(s);
  });
})();
