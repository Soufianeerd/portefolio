/* Budget d'un site : création, nom de domaine, hébergement. Les prix viennent de data/site.json. */
(function () {
  "use strict";
  const f = document.querySelector("[data-frais]"); if (!f) return;
  const P = JSON.parse(f.dataset.frais), H = P.hebergement, $ = (s) => f.querySelector(s), dom = $("[data-dom]"), du = $(".du2");
  const e = (v) => (Math.round(v * 100) % 100 ? v.toFixed(2).replace(".", ",") : String(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, (m, x, i, t) => (t.includes(",") && i > t.indexOf(",") ? m : "\u202f")) + "\u00a0€";
  const calcule = () => { const c = f.elements.s.value === "c", x = f.elements.e.value, d = f.elements.d.value, t = P[x];
    dom.disabled = c; du.hidden = x === "0"; const n = c || !t ? 0 : d === "4" ? t.quatre : t.premiere, a = (c ? 549 : 369) + n, m = c ? 89 : H;
    $("[data-a]").textContent = e(a); $("[data-b]").textContent = e(m); $("[data-t]").textContent = e(a + 12 * m);
    $("[data-ct]").innerHTML = c ? "Domaine et hébergement" : !t ? "Votre domaine actuel" : `Domaine, dès la ${d === "4" ? 5 : 2}<sup>e</sup> année`; $("[data-c]").textContent = c ? "compris" : !t ? "inchangé" : e(t.suite) + " par an"; };
  f.addEventListener("change", calcule); f.addEventListener("submit", (x) => x.preventDefault()); calcule();
})();
