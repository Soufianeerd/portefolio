/* Motion design du site : GSAP + ScrollTrigger + SplitText + Lenis (fichiers locaux dans vendor/).
   Tout est optionnel : sans JavaScript ou avec « réduire les animations », la page reste complète et lisible. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var loader = document.querySelector("[data-loader]");

  function hideLoader() { if (loader) loader.hidden = true; }
  if (!window.gsap || !window.ScrollTrigger || reduce) {
    hideLoader();
    document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = Number(el.dataset.count).toLocaleString("fr-FR"); });
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var ease = "expo.out";

  /* ---------- Défilement fluide ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: id === "#top" ? 0 : -80, duration: 1.4 });
      history.replaceState(null, "", id);
    });
  }

  /* ---------- Découpe des titres ---------- */
  function chars(el) {
    if (!window.SplitText) return [el];
    var s = new window.SplitText(el, { type: "lines,words,chars", linesClass: "line-mask" });
    return s.chars;
  }
  function lines(el) {
    if (!window.SplitText) return [el];
    var s = new window.SplitText(el, { type: "lines", linesClass: "line-mask" });
    s.lines.forEach(function (l) { l.innerHTML = '<span style="display:block">' + l.innerHTML + "</span>"; });
    return s.lines.map(function (l) { return l.firstChild; });
  }

  /* ---------- Chargement puis entrée de l'ouverture ---------- */
  var heroH = document.querySelector(".hero-h");
  var heroChars = heroH ? chars(heroH) : [];
  gsap.set(heroChars, { yPercent: 110 });
  gsap.set(".hero .eyebrow, .hero-sub", { autoAlpha: 0, y: 24 });
  gsap.set("[data-city-frame]", { clipPath: "inset(18% 8% 0% 8% round 28px)" });

  function intro() {
    var tl = gsap.timeline();
    tl.to(heroChars, { yPercent: 0, duration: 1.4, ease: ease, stagger: 0.018 })
      .to(".hero .eyebrow", { autoAlpha: 1, y: 0, duration: 1, ease: ease }, 0.2)
      .to(".hero-sub", { autoAlpha: 1, y: 0, duration: 1.2, ease: ease }, 0.5)
      .to("[data-city-frame]", { clipPath: "inset(0% 4% 0% 4% round 28px)", duration: 1.6, ease: ease }, 0.4);
  }
  var seen = false;
  try { seen = sessionStorage.getItem("seen-loader") === "1"; } catch (_e) { /* stockage indisponible */ }
  if (loader && !seen) {
    var n = loader.querySelector("[data-loader-n]"), o = { v: 0 };
    if (lenis) lenis.stop();
    gsap.timeline({ onComplete: function () { hideLoader(); if (lenis) lenis.start(); } })
      .to(o, { v: 100, duration: 1.5, ease: "power2.inOut", onUpdate: function () { n.textContent = Math.round(o.v); } })
      .to(loader, { yPercent: -100, duration: 1.1, ease: "expo.inOut" })
      .add(intro, "-=0.6");
    try { sessionStorage.setItem("seen-loader", "1"); } catch (_e) { /* rien */ }
  } else { hideLoader(); intro(); }

  /* ---------- Vignettes de l'ouverture : un service après l'autre ---------- */
  var cards = gsap.utils.toArray(".hcard");
  if (cards.length > 1) {
    gsap.set(cards[0], { clipPath: "inset(100% 0 0 0)", visibility: "visible" });
    gsap.to(cards[0], { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", delay: loader && !seen ? 2.4 : 0.6 });
    var ci = 0;
    setInterval(function () {
      if (document.hidden) return;
      var cur = cards[ci], next = cards[(ci + 1) % cards.length];
      gsap.set(next, { zIndex: 2, visibility: "visible", clipPath: "inset(100% 0 0 0)" });
      gsap.set(cur, { zIndex: 1 });
      gsap.fromTo(next.querySelector("img"), { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "expo.out" });
      gsap.to(next, { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "expo.inOut", onComplete: function () { gsap.set(cur, { visibility: "hidden" }); } });
      ci = (ci + 1) % cards.length;
    }, 2800);
    gsap.to(".hero-cards", { yPercent: -18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------- La photo de la ville s'ouvre en plein écran au défilement ---------- */
  gsap.to("[data-city-frame]", {
    clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
    scrollTrigger: { trigger: "[data-city]", start: "top 70%", end: "top top", scrub: true }
  });
  gsap.to(".hero-bg", { yPercent: 10, ease: "none", scrollTrigger: { trigger: "[data-city]", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(".city-info > *", { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1.2, ease: ease, scrollTrigger: { trigger: "[data-city]", start: "top 55%" } });

  /* ---------- Bandeau : vitesse liée au défilement ---------- */
  var track = document.querySelector(".marquee-track");
  if (track) {
    var x = 0, dir = -1, speed = 0.6, w = track.scrollWidth / 2;
    ST.create({ trigger: ".marquee", start: "top bottom", end: "bottom top", onUpdate: function (s) { dir = s.direction === 1 ? -1 : 1; speed = 0.6 + Math.min(Math.abs(s.getVelocity()) / 400, 6); } });
    gsap.ticker.add(function () {
      x += dir * speed; speed += (0.6 - speed) * 0.05;
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = "translate3d(" + x + "px,0,0)";
    });
    window.addEventListener("resize", function () { w = track.scrollWidth / 2; });
  }

  /* ---------- Présentation : les mots s'allument au fil de la lecture ---------- */
  document.querySelectorAll("[data-scrub-words]").forEach(function (el) {
    var words = window.SplitText ? new window.SplitText(el, { type: "words" }).words : [el];
    gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
  });
  gsap.from(".intro-for li", { y: 30, autoAlpha: 0, stagger: 0.06, duration: 1, ease: ease, scrollTrigger: { trigger: ".intro-for", start: "top 90%" } });

  /* ---------- Grands titres de section ---------- */
  document.querySelectorAll(".display[data-chars]").forEach(function (el) {
    var c = chars(el);
    gsap.from(c, { yPercent: 110, duration: 1.3, ease: ease, stagger: 0.015, scrollTrigger: { trigger: el, start: "top 85%" } });
  });

  /* ---------- Services : chaque scène entre en profondeur ---------- */
  var svcs = gsap.utils.toArray("[data-svc]");
  svcs.forEach(function (row, i) {
    var plate = row.querySelector("[data-plate]");
    var img = plate && plate.querySelector(":scope > img, :scope > .device");
    var flip = row.classList.contains("flip");
    var floats = row.querySelectorAll("[data-depth]");

    // Entrée : la photo sort du fond (masque qui s'ouvre, léger zoom, rotation qui se redresse)
    gsap.fromTo(plate, { clipPath: "inset(24% 18% 24% 18% round 40px)", rotate: flip ? 4 : -4, scale: 0.86 },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", rotate: 0, scale: 1, ease: "none",
        scrollTrigger: { trigger: row, start: "top 95%", end: "top 25%", scrub: 1 } });
    if (img) gsap.fromTo(img, { scale: 1.35, yPercent: 6 }, { scale: 1.02, yPercent: -6, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
    // Les éléments flottants avancent plus vite que la photo (profondeur)
    floats.forEach(function (f) {
      var d = parseFloat(f.dataset.depth) || 1;
      gsap.fromTo(f, { y: 90 * d, autoAlpha: 0 }, { y: -50 * d, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: row, start: "top 90%", end: "bottom 20%", scrub: 1 } });
    });
    // Texte : numéro, titre ligne par ligne, paragraphe, liste, bouton
    var tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 62%" } });
    var h = row.querySelector(".svc-h"), p = row.querySelector(".svc-p");
    tl.from(row.querySelector(".svc-n"), { y: 20, autoAlpha: 0, duration: 0.8, ease: ease })
      .from(h ? lines(h) : [], { yPercent: 105, duration: 1.2, ease: ease, stagger: 0.08 }, 0.05)
      .from(p ? lines(p) : [], { yPercent: 105, duration: 1, ease: ease, stagger: 0.05 }, 0.25)
      .from(row.querySelectorAll(".s-ticks li"), { x: flip ? -30 : 30, opacity: 0, duration: 0.8, ease: ease, stagger: 0.07 }, 0.4)
      .from(row.querySelectorAll(".builder, .btn"), { y: 24, opacity: 0, duration: 0.9, ease: ease, stagger: 0.08 }, 0.55);
    // Chiffres et barres
    ST.create({ trigger: row, start: "top 55%", once: true, onEnter: function () {
      row.querySelectorAll("[data-count]").forEach(function (el) {
        var o = { v: 0 }, to = Number(el.dataset.count);
        gsap.to(o, { v: to, duration: 2, ease: "power3.out", onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("fr-FR"); } });
      });
      var bars = row.querySelectorAll(".bars i");
      if (bars.length) gsap.fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 1.4, ease: ease, stagger: 0.06 });
    } });
    // Couleur de fond qui glisse d'un service à l'autre
    ST.create({ trigger: row, start: "top 50%", end: "bottom 50%", onToggle: function (s) {
      if (s.isActive) gsap.to(document.body, { backgroundColor: row.dataset.bg || "#ece8e0", duration: 1.2, ease: "power2.out", overwrite: "auto" });
      var links = document.querySelectorAll("[data-svc-index] a");
      if (s.isActive) links.forEach(function (a, k) { a.classList.toggle("is-on", k === i); });
    } });
  });
  var index = document.querySelector("[data-svc-index]");
  if (index && svcs.length) ST.create({ trigger: svcs[0], endTrigger: svcs[svcs.length - 1], start: "top 50%", end: "bottom 50%",
    onToggle: function (s) { index.classList.toggle("is-on", s.isActive); if (!s.isActive) gsap.to(document.body, { backgroundColor: "#ece8e0", duration: 1 }); } });

  /* ---------- Inclinaison 3D à la souris ---------- */
  if (fine) document.querySelectorAll("[data-tilt]").forEach(function (box) {
    var rx = gsap.quickTo(box, "rotationX", { duration: 0.9, ease: "power3.out" });
    var ry = gsap.quickTo(box, "rotationY", { duration: 0.9, ease: "power3.out" });
    var fl = Array.prototype.map.call(box.querySelectorAll("[data-depth]"), function (f) {
      var d = parseFloat(f.dataset.depth) || 1;
      return { d: d, x: gsap.quickTo(f, "x", { duration: 1, ease: "power3.out" }), r: gsap.quickTo(f, "rotation", { duration: 1, ease: "power3.out" }) };
    });
    gsap.set(box, { transformPerspective: 1400, transformStyle: "preserve-3d" });
    box.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * 9); ry(px * 12);
      fl.forEach(function (f) { f.x(px * 34 * f.d); f.r(px * 3 * f.d); });
    });
    box.addEventListener("pointerleave", function () { rx(0); ry(0); fl.forEach(function (f) { f.x(0); f.r(0); }); });
  });

  /* ---------- Vidéo : le cadre grandit jusqu'au plein écran ---------- */
  var reelBox = document.querySelector("[data-reel-box]");
  if (reelBox) {
    gsap.fromTo(reelBox, { width: "56%", borderRadius: 28 }, { width: "100%", borderRadius: 18, ease: "none",
      scrollTrigger: { trigger: reelBox, start: "top 95%", end: "top 15%", scrub: 1 } });
    var loop = reelBox.querySelector("[data-reel-loop]");
    if (loop) ST.create({ trigger: reelBox, start: "top 80%", end: "bottom 20%",
      onToggle: function (s) { if (s.isActive) { loop.preload = "auto"; var p = loop.play(); if (p && p.catch) p.catch(function () {}); } else loop.pause(); } });
    var play = reelBox.querySelector("[data-reel-play]");
    if (fine && play) {
      var qx = gsap.quickTo(play, "x", { duration: 0.6, ease: "power3.out" }), qy = gsap.quickTo(play, "y", { duration: 0.6, ease: "power3.out" });
      reelBox.addEventListener("pointermove", function (e) { var r = reelBox.getBoundingClientRect(); qx(e.clientX - r.left - r.width / 2); qy(e.clientY - r.top - r.height / 2); });
      reelBox.addEventListener("pointerleave", function () { qx(0); qy(0); });
    }
  }

  /* ---------- Où j'interviens ---------- */
  document.querySelectorAll("[data-parallax]").forEach(function (el) {
    var v = parseFloat(el.dataset.parallax) || 6;
    gsap.fromTo(el.firstElementChild, { yPercent: -v }, { yPercent: v, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.from(".world-h > *", { yPercent: 60, autoAlpha: 0, duration: 1.3, ease: ease, stagger: 0.12, scrollTrigger: { trigger: ".world-h", start: "top 85%" } });
  gsap.from(".wcard", { y: 120, autoAlpha: 0, duration: 1.4, ease: ease, stagger: 0.15, scrollTrigger: { trigger: ".world-cards", start: "top 80%" } });
  gsap.from(".world-points > div", { y: 40, autoAlpha: 0, duration: 1, ease: ease, stagger: 0.1, scrollTrigger: { trigger: ".world-points", start: "top 85%" } });

  /* ---------- Titres des sections reprises ---------- */
  document.querySelectorAll(".section h2").forEach(function (el) {
    gsap.from(lines(el), { yPercent: 105, duration: 1.2, ease: ease, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 85%" } });
  });

  /* ---------- En-tête : se cache en descendant, revient en remontant ---------- */
  var bar = document.querySelector("[data-topbar]");
  if (bar) ST.create({ start: 0, end: "max", onUpdate: function (s) {
    var y = s.scroll();
    bar.classList.toggle("is-scrolled", y > 40);
    bar.classList.toggle("is-hidden", window.innerWidth > 1060 && y > 600 && s.direction === 1 && !document.body.classList.contains("menu-open"));
  } });

  /* ---------- Curseur et boutons aimantés ---------- */
  if (fine) {
    var cur = document.querySelector("[data-cursor]"), label = cur && cur.querySelector("[data-cursor-label]");
    if (cur) {
      var cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3.out" }), cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3.out" });
      window.addEventListener("pointermove", function (e) {
        cur.classList.add("is-on"); cx(e.clientX); cy(e.clientY);
        var t = e.target.closest ? e.target : null;
        var lab = t && t.closest("[data-cursor-text], [data-reel-box], [data-plate]");
        var link = t && t.closest("a, button, label, summary, input, textarea");
        var text = lab ? (lab.dataset.cursorText || (lab.hasAttribute("data-reel-box") ? "Lecture" : "")) : "";
        cur.classList.toggle("is-label", !!text);
        cur.classList.toggle("is-link", !text && !!link);
        if (label) label.textContent = text;
      }, { passive: true });
      document.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
    }
    document.querySelectorAll("[data-magnetic]").forEach(function (b) {
      var mx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3.out" }), my = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3.out" });
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener("pointerleave", function () { mx(0); my(0); });
    });
  }

  window.addEventListener("load", function () { ST.refresh(); });
})();
