/* Motion du site : GSAP + ScrollTrigger + SplitText + Lenis (fichiers locaux dans vendor/).
   Entrées au défilement, photos qui se dévoilent avec un léger parallaxe, chiffres qui comptent.
   Rien ne suit la souris. Sans JavaScript ou avec « réduire les animations », tout reste visible. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var ease = "expo.out";

  /* ---------- Défilement fluide ---------- */
  if (window.Lenis) {
    var lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      var t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -84, duration: 1.2 });
    });
  }

  function lines(el) {
    if (!window.SplitText) return [el];
    var s = new window.SplitText(el, { type: "lines", linesClass: "line-mask" });
    s.lines.forEach(function (l) { l.innerHTML = '<span style="display:block">' + l.innerHTML + "</span>"; });
    return s.lines.map(function (l) { return l.firstChild; });
  }

  /* ---------- Ouverture ---------- */
  var h1 = document.querySelector(".hero-h");
  var tl = gsap.timeline({ defaults: { ease: ease } });
  tl.from(".pill", { y: 16, opacity: 0, duration: 0.8 })
    .from(h1 ? lines(h1) : [], { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.1)
    .from(".hero .lead", { y: 24, opacity: 0, duration: 1 }, 0.45)
    .from(".hero-cta .btn", { y: 20, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.6)
    .from(".hero-proof li", { y: 20, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.75)
    .from(".hm", { clipPath: "inset(100% 0% 0% 0% round 22px)", duration: 1.4, ease: "expo.inOut", stagger: 0.12 }, 0.15)
    .from(".hm img", { scale: 1.3, duration: 1.8, stagger: 0.12 }, 0.15);
  gsap.to(".hm1 img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- Chiffres ---------- */
  gsap.from(".numbers > div", { y: 40, opacity: 0, duration: 1, ease: ease, stagger: 0.08, scrollTrigger: { trigger: ".numbers", start: "top 85%" } });
  ST.create({ trigger: ".numbers", start: "top 80%", once: true, onEnter: function () {
    document.querySelectorAll(".numbers [data-count]").forEach(function (el) {
      var o = { v: 0 }, to = Number(el.dataset.count);
      gsap.to(o, { v: to, duration: to > 10 ? 1.8 : 1.1, ease: "power3.out", onUpdate: function () { el.textContent = Math.round(o.v); } });
    });
  } });

  /* ---------- Titres de section ---------- */
  document.querySelectorAll(".h2[data-lines], .section h2").forEach(function (el) {
    gsap.from(lines(el), { yPercent: 105, duration: 1.1, ease: ease, stagger: 0.07, scrollTrigger: { trigger: el, start: "top 86%" } });
  });
  gsap.from(".s-intro, .s-chips a", { y: 20, opacity: 0, duration: 0.8, ease: ease, stagger: 0.04, scrollTrigger: { trigger: ".s-head", start: "top 80%" } });

  /* ---------- Services ---------- */
  gsap.utils.toArray("[data-svc]").forEach(function (row) {
    var flip = row.classList.contains("flip");
    var main = row.querySelector(".main"), img = main && main.querySelector("img");
    // La photo se dévoile depuis le côté du texte, puis glisse doucement pendant le défilement
    gsap.fromTo(main, { clipPath: flip ? "inset(0% 0% 0% 100% round 22px)" : "inset(0% 100% 0% 0% round 22px)" },
      { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: row, start: "top 75%" } });
    if (img) {
      gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: ease, scrollTrigger: { trigger: row, start: "top 75%" } });
      gsap.fromTo(img, { yPercent: -9 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
    }
    row.querySelectorAll(".side").forEach(function (s) {
      gsap.from(s, { y: 60, opacity: 0, duration: 1.2, ease: ease, delay: 0.5, scrollTrigger: { trigger: row, start: "top 70%" } });
      gsap.to(s, { yPercent: -40 * (parseFloat(s.dataset.speed) || 0.15), ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.from(row.querySelector(".svc-tag"), { scale: 0, duration: 0.8, ease: "back.out(2)", delay: 0.6, scrollTrigger: { trigger: row, start: "top 75%" } });
    var h = row.querySelector(".svc-h");
    var t = gsap.timeline({ defaults: { ease: ease }, scrollTrigger: { trigger: row, start: "top 68%" } });
    t.from(row.querySelector(".svc-n"), { y: 16, opacity: 0, duration: 0.7 })
      .from(h ? lines(h) : [], { yPercent: 105, duration: 1, stagger: 0.07 }, 0.05)
      .from(row.querySelectorAll(".svc-p, .ex-t"), { y: 20, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.2)
      .from(row.querySelectorAll(".ex li, .builder"), { y: 22, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.3)
      .from(row.querySelector(".btn"), { y: 18, opacity: 0, duration: 0.8 }, 0.5);
  });

  /* ---------- Qui je suis ---------- */
  gsap.from(".about-intro p:not(.eyebrow), .stack li", { y: 24, opacity: 0, duration: 0.9, ease: ease, stagger: 0.05, scrollTrigger: { trigger: ".about", start: "top 70%" } });
  gsap.from(".how li", { y: 40, opacity: 0, duration: 1, ease: ease, stagger: 0.08, scrollTrigger: { trigger: ".how", start: "top 80%" } });

  /* ---------- Vidéo : démarre en boucle muette quand elle est visible ---------- */
  var reel = document.querySelector(".reel-box");
  if (reel) {
    gsap.from(reel, { y: 60, opacity: 0, scale: 0.94, duration: 1.3, ease: ease, scrollTrigger: { trigger: reel, start: "top 85%" } });
    var loop = reel.querySelector("[data-reel-loop]");
    if (loop) ST.create({ trigger: reel, start: "top 85%", end: "bottom 15%", onToggle: function (s) {
      if (s.isActive) { loop.preload = "auto"; var p = loop.play(); if (p && p.catch) p.catch(function () {}); } else loop.pause();
    } });
  }

  /* ---------- En-tête ---------- */
  var bar = document.querySelector("[data-topbar]");
  if (bar) ST.create({ start: 0, end: "max", onUpdate: function (s) { bar.classList.toggle("is-scrolled", s.scroll() > 10); } });

  window.addEventListener("load", function () { ST.refresh(); });
})();
