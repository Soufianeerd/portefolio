/* Appareils réparés : avant, puis après. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Diaporama : l'appareil abîmé devient réparé, puis on passe au suivant. Un tour, puis il s'arrête. */
  const dia = $("[data-dia]");
  if (dia) { const D = $$(".dv", dia), B = $$("figcaption button", dia); let t = [], tours = 0;
    const charge = d => Promise.all($$("img", d).map(m => { m.loading = "eager"; return m.decode().catch(() => {}); }));
    let tour = 0;
    const net = () => { t.forEach(clearTimeout); t = []; };
    const montre = (i, suite) => { net(); const n0 = ++tour, pret = charge(D[i]); charge(D[(i + 1) % D.length]); D.forEach((d, k) => { d.classList.toggle("on", k === i); if (k !== i) d.classList.remove("ap"); }); B.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); { const z = B[i].parentNode, c = B[i]; z.scrollTo({ left: c.offsetLeft - (z.clientWidth - c.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); } const d = D[i];
      if (calm) { d.classList.add("ap"); return; }
      d.classList.add("net"); d.classList.remove("ap"); void d.offsetWidth; d.classList.remove("net");
      t.push(setTimeout(() => pret.then(() => { if (n0 === tour) { d.classList.add("ap"); } }), 1500)); if (suite) t.push(setTimeout(() => { const n = (i + 1) % D.length; if (n === 0 && ++tours >= 1) return; montre(n, true); }, 5000)); };
    B.forEach((b, i) => b.addEventListener("click", () => montre(i, false)));
    if (calm) montre(0, false); else new IntersectionObserver((L, io) => { if (L[0].isIntersecting) { io.disconnect(); montre(0, true); } }, { threshold: .3 }).observe(dia); }
})();
