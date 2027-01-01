/* Patron immersif métier : traversée au défilement et contact une question à la fois.
   Sans JS ou avec « réduire les animations », la page reste lisible : images et légendes empilées. */
(function () {
  "use strict";
  var trav = document.querySelector(".trav");
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)");

  function traversee() {
    if (!trav || reduit.matches) { document.documentElement.classList.remove("imm"); return; }
    var scenes = [].slice.call(trav.querySelectorAll(".sc"));
    var n = scenes.length, raf = 0, indice = trav.querySelector(".indice");
    document.documentElement.classList.add("imm");
    scenes.forEach(function (s, i) { s.style.zIndex = String(n - i); s.querySelector("img").style.transformOrigin = s.getAttribute("data-point") || "50% 55%"; });
    function taille() { trav.style.height = (n * 100 + 40) + "svh"; }
    function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function dessiner() {
      raf = 0;
      var r = trav.getBoundingClientRect(), h = trav.offsetHeight - window.innerHeight;
      var p = h > 0 ? borne(-r.top / h) * (n - 0.6) : 0;
      scenes.forEach(function (s, i) {
        var l = p - i, avance = borne(l), approche = borne(l + 1);
        var img = s.querySelector("img"), cap = s.querySelector("figcaption");
        // On avance dans la scène (zoom), la suivante se dévoile derrière, légèrement en retrait.
        var echelle = l >= 0 ? 1 + 0.5 * avance * avance : 0.92 + 0.08 * approche;
        img.style.transform = "scale(" + echelle.toFixed(4) + ")";
        s.style.opacity = i === n - 1 ? "1" : String(1 - borne((l - 0.45) / 0.45));
        var c = (i === n - 1 && l > 0) ? 1 : 1 - borne(Math.abs(l) / 0.35);
        cap.style.opacity = c.toFixed(3);
        cap.style.transform = "translateY(" + ((1 - c) * 28).toFixed(1) + "px)";
      });
      if (indice) indice.style.opacity = p < 0.15 ? "0.85" : "0";
    }
    function demander() { if (!raf) raf = requestAnimationFrame(dessiner); }
    taille(); dessiner();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", function () { taille(); demander(); });
  }

  function questions() {
    var f = document.querySelector(".qs");
    if (!f) return;
    var qs = [].slice.call(f.querySelectorAll(".q")), fin = f.querySelector(".fin");
    function montrer(k) {
      qs.forEach(function (q, i) { q.hidden = i !== k; });
      fin.hidden = k < qs.length;
      var cible = k < qs.length ? qs[k].querySelector(".ch1") : fin.querySelector("button");
      if (cible) cible.focus({ preventScroll: true });
    }
    qs.forEach(function (q, k) {
      q.addEventListener("click", function (e) { if (e.target.closest(".ch1")) montrer(k + 1); });
    });
    fin.querySelector(".reprendre").addEventListener("click", function () { montrer(0); });
    f.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  traversee();
  questions();
})();
