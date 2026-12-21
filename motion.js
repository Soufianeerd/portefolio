/* Motion de l'univers « bon d'intervention » (GSAP + ScrollTrigger + SplitText + Lenis, fichiers locaux).
   Moment signature : à l'arrivée, la copie jaune glisse de sous l'original, la signature s'écrit, le tampon frappe.
   Ensuite, chaque pièce jointe (exemple d'interface) se met en marche quand elle entre à l'écran.
   Rien ne suit la souris. Sans JavaScript ou avec « réduire les animations », tout reste visible et lisible. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Les pièces jointes s'animent quand elles sont visibles (aussi sans GSAP). */
  function startDemo(d) {
    if (d.dataset.live) return;
    d.dataset.live = "1";
    d.style.setProperty("--play", "running");
    d.querySelectorAll(".a-row").forEach(function (r) { r.style.setProperty("--p", 1); });
    d.querySelectorAll(".bars i").forEach(function (b) { b.style.setProperty("--sy", 1); });
    d.querySelectorAll(".track").forEach(function (t) { t.style.setProperty("--tp", 1); });
    var steps = d.querySelectorAll(".step-x");
    if (steps.length && !reduce) {
      var k = 0;
      var tick = function () {
        steps.forEach(function (s, i) { s.classList.toggle("is-on", i === k); s.classList.toggle("is-done", i < k || k === steps.length); });
        k = k >= steps.length ? 0 : k + 1;
      };
      tick(); setInterval(tick, 1100);
    } else steps.forEach(function (s) { s.classList.add("is-done"); });
    if (!reduce && window.gsap) d.querySelectorAll("[data-count]").forEach(function (el) {
      var to = Number(el.dataset.count), o = { v: 0 };
      window.gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("fr-FR"); } });
    });
  }
  var demos = document.querySelectorAll(".demo");
  if (reduce || !("IntersectionObserver" in window)) demos.forEach(startDemo);
  else {
    demos.forEach(function (d) {
      d.style.setProperty("--play", "paused");
      d.querySelectorAll(".a-row").forEach(function (r) { r.style.setProperty("--p", 0); });
      d.querySelectorAll(".bars i").forEach(function (b) { b.style.setProperty("--sy", 0.05); });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { startDemo(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    demos.forEach(function (d) { io.observe(d); });
  }

  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var ease = "expo.out";

  /* ---------- Défilement fluide ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      var t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -76, duration: 1.1 });
    });
  }

  function lines(el) {
    if (!window.SplitText) return [el];
    var s = new window.SplitText(el, { type: "lines", linesClass: "line-mask" });
    s.lines.forEach(function (l) { l.innerHTML = '<span style="display:block">' + l.innerHTML + "</span>"; });
    return s.lines.map(function (l) { return l.firstChild; });
  }

  /* ---------- Moment signature : la liasse se met en place ---------- */
  var h1 = document.querySelector(".hero-h");
  var sig = document.querySelector(".original .sig");
  var tl = gsap.timeline({ defaults: { ease: ease } });
  tl.from(".original", { y: 40, rotation: -1.2, opacity: 0, duration: 1 })
    .from(".copy", { x: -90, rotation: -2.5, opacity: 0, duration: 1.2, ease: "expo.out" }, 0.25)
    .from(h1 ? lines(h1) : [], { yPercent: 105, duration: 1, stagger: 0.07 }, 0.3)
    .from(".original .lead, .terms > div", { y: 16, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.55)
    .from(".copy .step:not([hidden]) .choice", { y: 10, opacity: 0, duration: 0.6, stagger: 0.035 }, 0.75);
  if (sig) tl.fromTo(sig, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut" }, 1.0);
  tl.fromTo(".original .stamp", { scale: 2.2, opacity: 0, rotation: -22 }, { scale: 1, opacity: 0.88, rotation: -9, duration: 0.45, ease: "power4.in" }, 1.7)
    .to(".original", { x: 2, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, 2.13)
    .from(".num", { opacity: 0, scale: 1.5, duration: 0.4, ease: "power3.out" }, 1.4);

  /* Cocher une case : petite pression de stylo sur la copie */
  document.addEventListener("change", function (e) {
    var c = e.target.closest && e.target.closest(".copy .choice");
    if (c) gsap.fromTo(c.querySelector("span"), { scale: 0.985 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
  });
  /* Un bouton « Cocher » d'une prestation : on remonte au bon et la case cochée s'éclaire */
  document.addEventListener("lead:preselect", function () {
    setTimeout(function () {
      var on = document.querySelector(".copy .choice input:checked + span");
      if (on) gsap.fromTo(on, { backgroundColor: "rgba(255,255,255,.95)" }, { backgroundColor: "rgba(255,255,255,.55)", duration: 1.4, ease: "power2.out", clearProps: "backgroundColor" });
    }, 900);
  });

  /* ---------- Détail des prestations ---------- */
  gsap.from(".ledger", { y: 60, opacity: 0, duration: 1.1, ease: ease, scrollTrigger: { trigger: ".presta", start: "top 85%" } });
  gsap.utils.toArray("[data-svc]").forEach(function (row) {
    var h = row.querySelector(".l-h");
    var t = gsap.timeline({ defaults: { ease: ease }, scrollTrigger: { trigger: row, start: "top 72%" } });
    t.from(h, { y: 30, opacity: 0, duration: 0.8 })
      .from(row.querySelectorAll(".l-desc > p, .incl li, .builder, .l-desc > .btn"), { y: 16, opacity: 0, duration: 0.7, stagger: 0.04 }, 0.1)
      .from(row.querySelector(".l-att"), { y: 70, rotation: row.matches(":nth-child(even)") ? -4 : 4, opacity: 0, duration: 1.1 }, 0.05)
      .from(row.querySelector(".clip"), { y: -30, opacity: 0, duration: 0.5, ease: "back.out(2)" }, 0.6);
  });

  /* ---------- L'intervenant ---------- */
  gsap.from(".pink", { x: -50, rotation: -1.5, opacity: 0, duration: 1.1, ease: ease, scrollTrigger: { trigger: ".interv", start: "top 78%" } });
  gsap.from(".reel-sheet", { y: 60, rotation: 2, opacity: 0, duration: 1.1, ease: ease, scrollTrigger: { trigger: ".interv", start: "top 78%" } });
  gsap.from(".ident > div", { y: 14, opacity: 0, duration: 0.6, stagger: 0.05, ease: ease, scrollTrigger: { trigger: ".ident", start: "top 82%" } });
  var sig2 = document.querySelector(".pink .sig");
  if (sig2) gsap.fromTo(sig2, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut", scrollTrigger: { trigger: sig2, start: "top 90%" } });
  var loop = document.querySelector("[data-reel-loop]");
  if (loop) ST.create({ trigger: loop, start: "top 95%", end: "bottom 5%", onToggle: function (s) {
    if (s.isActive) { var p = loop.play(); if (p && p.catch) p.catch(function () {}); } else loop.pause();
  } });

  /* ---------- Méthode : les quatre feuillets se posent l'un après l'autre ---------- */
  gsap.from("#methode .tl-card", { y: 80, opacity: 0, duration: 1, ease: ease, stagger: 0.12, scrollTrigger: { trigger: "#methode .timeline", start: "top 78%" } });
  gsap.from("#methode .tl-tag", { scale: 2, opacity: 0, duration: 0.35, ease: "power4.in", stagger: 0.12, delay: 0.6, scrollTrigger: { trigger: "#methode .timeline", start: "top 78%" } });

  /* ---------- Titres de section ---------- */
  document.querySelectorAll(".presta .h2, .interv .h2, .section h2, .final .h2").forEach(function (el) {
    gsap.from(lines(el), { yPercent: 105, duration: 1, ease: ease, stagger: 0.06, scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  gsap.from(".price-card", { y: 50, opacity: 0, duration: 0.9, ease: ease, stagger: 0.08, scrollTrigger: { trigger: "#tarifs .price-grid", start: "top 82%" } });

  window.addEventListener("load", function () { ST.refresh(); });
})();
