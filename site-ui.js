/* Couche UI : apparitions au scroll, en-tête, menu mobile, formulaire pas à pas.
   Aucune dépendance. Si ce fichier ne se charge pas, la page reste entièrement utilisable. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Apparition au défilement (une seule fois, en cascade) ---------- */
  function initReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var groups = [
      ".hero-inner > :not(h1)",
      ".head > :not(h2)",
      ".pains > .pain",
      ".band-inner > :not(h2)",
      ".svc-mock",
      ".timeline > .tl-step",
      ".tabs",
      ".faq-list > .faq-item",
      ".faq-help",
      ".contact-wrap",
      ".footer > *"
    ];
    var items = [];
    groups.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        var siblings = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.matches(sel); });
        el.style.setProperty("--i", Math.min(siblings.indexOf(el), 5));
        el.classList.add("reveal");
        items.push(el);
      });
    });
    root.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
    // Filet de sécurité : rien ne doit rester invisible (impression, ancre profonde…)
    window.addEventListener("beforeprint", function () { items.forEach(function (el) { el.classList.add("is-visible"); }); });
  }

  /* ---------- 2. En-tête : ombre au scroll + section active ---------- */
  function initHeader() {
    var header = document.querySelector("header");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 10); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!("IntersectionObserver" in window)) return;
    var links = {};
    document.querySelectorAll('.navlinks > a[href^="#"]:not(.navcta)').forEach(function (a) {
      links[a.getAttribute("href").slice(1)] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); links[k].removeAttribute("aria-current"); });
          if (!link) return;
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id], main > section.hero").forEach(function (sec) { io.observe(sec); });
  }

  /* ---------- 3. Menu mobile plein écran ---------- */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu-open]");
    var menu = document.getElementById("mobile-menu");
    if (!toggle || !menu) return;
    var closeBtn = menu.querySelector("[data-menu-close]");
    menu.querySelectorAll("nav a").forEach(function (a, i) { a.style.setProperty("--i", i); });

    function open() {
      menu.classList.add("is-open");
      menu.removeAttribute("inert");
      menu.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("menu-open");
      closeBtn.focus();
    }
    function close(restoreFocus) {
      menu.classList.remove("is-open");
      menu.setAttribute("inert", "");
      menu.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
      if (restoreFocus) toggle.focus();
    }
    toggle.addEventListener("click", open);
    closeBtn.addEventListener("click", function () { close(true); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) close(true);
    });
    window.matchMedia("(min-width: 681px)").addEventListener("change", function (m) { if (m.matches) close(false); });
  }

  /* ---------- 4. Formulaire : une question à la fois ---------- */
  function initStepper() {
    var form = document.getElementById("lead-form");
    if (!form) return;
    var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
    if (steps.length < 2) return;
    var bar = form.querySelector(".stepper-bar i");
    var label = form.querySelector("[data-step-label]");
    var back = form.querySelector("[data-step-back]");
    var next = form.querySelector("[data-step-next]");
    var current = 0;

    root.classList.add("js-steps");

    function show(index, fromBack) {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach(function (s, i) {
        s.classList.toggle("is-current", i === current);
        s.classList.toggle("from-back", i === current && !!fromBack);
      });
      // Gradient d'objectif : la barre démarre déjà entamée et accélère vers la fin.
      var pct = [20, 45, 72, 92][current] || Math.round(((current + 1) / steps.length) * 100);
      if (bar) bar.style.setProperty("--p", pct + "%");
      if (label) label.textContent = "Étape " + (current + 1) + " sur " + steps.length;
      back.hidden = current === 0;
      form.classList.toggle("on-last", current === steps.length - 1);
      next.hidden = !!steps[current].querySelector(".choices") || current === steps.length - 1;
      var actions = next.parentNode;
      actions.hidden = back.hidden && next.hidden && current !== steps.length - 1;
    }

    function focusStep() {
      var target = steps[current].querySelector("input:not([type=radio]), textarea") || steps[current].querySelector("legend");
      if (target && target.tagName === "LEGEND") { target.setAttribute("tabindex", "-1"); }
      if (target) target.focus({ preventScroll: true });
    }

    function validate(step) {
      var ok = true;
      step.querySelectorAll("input[required], textarea[required]").forEach(function (input) {
        var valid = input.value.trim() !== "" && input.validity.valid;
        input.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && ok) { input.focus(); ok = false; }
      });
      var radios = step.querySelectorAll("input[type=radio]");
      if (radios.length && !step.querySelector("input[type=radio]:checked")) ok = false;
      return ok;
    }

    // Un clic sur une réponse fait avancer : pas de bouton « Suivant » à chercher.
    form.addEventListener("change", function (e) {
      if (e.target.type !== "radio") return;
      var step = e.target.closest(".step");
      if (steps.indexOf(step) !== current) return;
      window.setTimeout(function () { show(current + 1); focusStep(); }, reduce ? 0 : 220);
    });
    next.addEventListener("click", function () {
      if (!validate(steps[current])) return;
      show(current + 1); focusStep();
    });
    back.addEventListener("click", function () { show(current - 1, true); focusStep(); });
    // Entrée dans un champ texte = étape suivante (sauf zone de texte et dernière étape)
    form.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.target.tagName === "TEXTAREA" || current === steps.length - 1) return;
      if (e.target.matches("input")) { e.preventDefault(); next.click(); }
    });
    form.addEventListener("input", function (e) {
      if (e.target.getAttribute("aria-invalid") === "true" && e.target.validity.valid && e.target.value.trim()) {
        e.target.setAttribute("aria-invalid", "false");
      }
    });
    // Validation douce avant l'envoi : on montre le champ manquant, sans tout effacer.
    form.addEventListener("submit", function (e) {
      if (!validate(steps[current])) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    // Un bouton « Recevoir mon audit » ou une offre présélectionne la réponse 1.
    form.addEventListener("lead:preselect", function () { show(1); });
    form.addEventListener("lead:success", function () {
      form.classList.add("is-done");
      var h = form.querySelector(".form-success h3");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    });
    var again = form.querySelector("[data-form-again]");
    if (again) again.addEventListener("click", function () {
      form.classList.remove("is-done");
      var fb = form.querySelector("[data-form-feedback]");
      if (fb) fb.hidden = true;
      show(0); focusStep();
    });

    show(0);
  }


  /* ---------- 5. Widgets : compteurs, jauge d'audit, méthode, lumière ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    if (reduce) { el.textContent = target; return; }
    var start = null, dur = 1400;
    function tick(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased);
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function onceVisible(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: threshold || 0.35 });
    io.observe(el);
  }
  function initWidgets() {
    var audit = document.querySelector("[data-audit]");
    if (audit) {
      audit.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = "0"; });
      onceVisible(audit, function () {
        window.setTimeout(function () {
          var val = audit.querySelector(".gauge .val");
          if (val) {
            var score = parseInt(val.getAttribute("data-score"), 10) || 0;
            val.style.strokeDashoffset = String(377 * (1 - score / 100));
          }
          audit.querySelectorAll("[data-w]").forEach(function (bar) { bar.style.width = bar.getAttribute("data-w") + "%"; });
          audit.querySelectorAll("[data-count]").forEach(countUp);
          window.setTimeout(function () { audit.classList.add("is-live"); }, reduce ? 0 : 900);
        }, reduce ? 0 : 350);
      }, 0.3);
    }
    document.querySelectorAll(".stats [data-count]").forEach(function (el) {
      el.textContent = "0";
      onceVisible(el, function () { countUp(el); }, 0.6);
    });
    // Ligne de la méthode qui se remplit au défilement
    var method = document.querySelector("[data-method]");
    if (method) {
      var line = method.querySelector(".method-line i");
      var cards = method.querySelectorAll(".step-card");
      var update = function () {
        var r = method.getBoundingClientRect();
        var vh = window.innerHeight;
        var k = Math.max(0, Math.min(1, (vh * 0.75 - r.top) / (r.height + vh * 0.25)));
        if (line) line.style.setProperty("--fill", Math.round(k * 100) + "%");
        cards.forEach(function (c, i) { c.classList.toggle("is-on", k >= (i + 0.2) / cards.length || k === 1); });
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
    }
    // Lumière qui suit la souris sur les cartes (souris uniquement)
    if (window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("pointermove", function (e) {
        var card = e.target.closest && e.target.closest(".spot");
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    }
  }


  /* ---------- 6. Fond de la page d'accueil selon la ville du visiteur ---------- */
  var CITIES = [
    { slug: "metz", name: "Metz", lat: 49.12, lon: 6.18, tz: "Europe/Paris", credit: "Timothée Gidenne" },
    { slug: "nancy", name: "Nancy", lat: 48.69, lon: 6.18, tz: "Europe/Paris", credit: "Florian K." },
    { slug: "luxembourg", name: "Luxembourg", lat: 49.61, lon: 6.13, tz: "Europe/Luxembourg", credit: "Cedric Letsch" },
    { slug: "paris", name: "Paris", lat: 48.86, lon: 2.35, tz: "Europe/Paris", credit: "Luca Micheli" },
    { slug: "strasbourg", name: "Strasbourg", lat: 48.58, lon: 7.75, tz: "Europe/Paris", credit: "Vincent Nicolas" },
    { slug: "lyon", name: "Lyon", lat: 45.76, lon: 4.84, tz: "Europe/Paris", credit: "Valentina Paurevic" },
    { slug: "marseille", name: "Marseille", lat: 43.30, lon: 5.37, tz: "Europe/Paris", credit: "Elisa Schmidt" },
    { slug: "lille", name: "Lille", lat: 50.63, lon: 3.06, tz: "Europe/Paris", credit: "Martin Robac" },
    { slug: "bordeaux", name: "Bordeaux", lat: 44.84, lon: -0.58, tz: "Europe/Paris", credit: "Wojciech Rzepka" },
    { slug: "toulouse", name: "Toulouse", lat: 43.60, lon: 1.44, tz: "Europe/Paris", credit: "Ilona Bellotto" },
    { slug: "nantes", name: "Nantes", lat: 47.22, lon: -1.55, tz: "Europe/Paris", credit: "Steven Roussel" },
    { slug: "nice", name: "Nice", lat: 43.70, lon: 7.27, tz: "Europe/Paris", credit: "Constantin" },
    { slug: "bruxelles", name: "Bruxelles", lat: 50.85, lon: 4.35, tz: "Europe/Brussels", credit: "Stephanie LeBlanc" }
  ];
  var WMO = { 0: "Ciel dégagé", 1: "Plutôt dégagé", 2: "Partiellement nuageux", 3: "Couvert", 45: "Brouillard", 48: "Brouillard givrant", 51: "Bruine légère", 53: "Bruine", 55: "Bruine forte", 61: "Pluie faible", 63: "Pluie", 65: "Forte pluie", 71: "Neige faible", 73: "Neige", 75: "Forte neige", 80: "Averses", 81: "Averses", 82: "Fortes averses", 85: "Averses de neige", 86: "Averses de neige", 95: "Orage", 96: "Orage et grêle", 99: "Orage et grêle" };
  function weatherIcon(code, isDay) {
    if (code === 0 || code === 1) return isDay ? "☀️" : "🌙";
    if (code === 2) return isDay ? "⛅" : "☁️";
    if (code === 3) return "☁️";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 71 && code <= 77 || code === 85 || code === 86) return "❄️";
    if (code >= 95) return "⛈️";
    if (code >= 51) return "🌧️";
    return "🌡️";
  }
  function norm(str) {
    return String(str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  }
  function distanceKm(a, b) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toRad, dLon = (b.lon - a.lon) * toRad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * toRad) * Math.cos(b.lat * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  // Ville exacte si elle a sa photo ; sinon la grande ville la plus proche (moins de 80 km) ; sinon aucun visuel de ville.
  function matchCity(name, lat, lon) {
    var n = norm(name);
    for (var i = 0; i < CITIES.length; i++) if (norm(CITIES[i].name) === n || CITIES[i].slug === n) return CITIES[i];
    if (n === "brussels" || n === "bruxellesbrussel") return CITIES[CITIES.length - 1];
    if (typeof lat === "number" && typeof lon === "number") {
      var best = null, bestD = 1e9;
      CITIES.forEach(function (c) { var d = distanceKm({ lat: lat, lon: lon }, c); if (d < bestD) { bestD = d; best = c; } });
      if (bestD <= 80) return best;
    }
    return null;
  }
  function initGeo() {
    var hero = document.querySelector("[data-geo-hero]");
    if (!hero) return;
    var layers = hero.querySelectorAll(".hero-bg-img");
    var cityEl = hero.querySelector("[data-geo-city]");
    var inlineEls = document.querySelectorAll("[data-geo-inline]");
    var dateEl = hero.querySelector("[data-geo-date]");
    var timeEl = hero.querySelector("[data-geo-time]");
    var wxEl = hero.querySelector("[data-geo-weather]");
    var creditEl = hero.querySelector("[data-geo-credit]");
    var select = hero.querySelector("[data-geo-select]");
    var tz = "Europe/Paris", front = 0, clock = null;

    function tick() {
      var now = new Date();
      try {
        dateEl.textContent = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(now);
        timeEl.textContent = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(now);
      } catch (_e) {
        dateEl.textContent = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
        timeEl.textContent = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
      }
    }
    function setImage(city) {
      if (creditEl) creditEl.textContent = city ? "Photo : " + city.credit + " / Unsplash" : "";
      hero.classList.toggle("has-city", !!city);
      if (!city) return;
      var src = "media/villes/" + city.slug + ".webp";
      var next = layers[1 - front];
      var img = new Image();
      img.onload = function () {
        next.style.backgroundImage = "url(" + src + ")";
        next.classList.add("is-on");
        layers[front].classList.remove("is-on");
        front = 1 - front;
      };
      img.src = src;
    }
    function setWeather(w) {
      if (!wxEl) return;
      if (!w || typeof w.temperature !== "number") { wxEl.hidden = true; return; }
      wxEl.hidden = false;
      wxEl.textContent = weatherIcon(w.code, w.isDay) + " " + w.temperature + " °C · " + (w.label || WMO[w.code] || "");
    }
    function apply(name, city, data) {
      var label = name || (city && city.name) || "";
      if (cityEl) cityEl.textContent = label || "Chez vous";
      inlineEls.forEach(function (el) { el.textContent = label ? "à " + label : "près de chez vous"; });
      tz = (data && data.timezone) || (city && city.tz) || tz;
      tick();
      if (!clock) clock = window.setInterval(tick, 15000);
      setImage(city);
      setWeather(data && data.weather);
      if (select) select.value = city ? city.slug : "";
    }
    function weatherDirect(lat, lon) {
      return fetch("https://api.open-meteo.com/v1/forecast?latitude=" + lat.toFixed(2) + "&longitude=" + lon.toFixed(2) + "&current=temperature_2m,weather_code,is_day&timezone=auto")
        .then(function (r) { if (!r.ok) throw new Error("meteo"); return r.json(); })
        .then(function (j) { var c = j.current || {}; return { timezone: j.timezone, weather: { temperature: Math.round(c.temperature_2m), code: c.weather_code, isDay: c.is_day === 1 } }; });
    }
    function loadCity(city) {
      apply(city.name, city, null);
      fetch("/api/geo?lat=" + city.lat + "&lon=" + city.lon)
        .then(function (r) { if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) throw new Error("geo"); return r.json(); })
        .catch(function () { return weatherDirect(city.lat, city.lon); })
        .then(function (d) { apply(city.name, city, d); })
        .catch(function () {});
    }
    if (select) {
      select.addEventListener("change", function () {
        var c = CITIES.filter(function (x) { return x.slug === select.value; })[0];
        if (c) loadCity(c);
      });
    }
    // Aperçu : ?ville=paris force une ville (utile pour tester).
    var forced = new URLSearchParams(location.search).get("ville");
    var forcedCity = forced ? matchCity(forced) : null;
    if (forcedCity) { loadCity(forcedCity); return; }

    tick();
    if (!clock) clock = window.setInterval(tick, 15000);
    fetch("/api/geo")
      .then(function (r) { if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) throw new Error("geo"); return r.json(); })
      .then(function (d) {
        var city = matchCity(d.city, d.lat, d.lon);
        apply(d.city || (city && city.name), city, d);
      })
      .catch(function () { loadCity(CITIES[0]); });
  }


  /* ---------- 7. Titres révélés mot par mot ---------- */
  function initSplit() {
    var els = document.querySelectorAll("[data-split]");
    if (!els.length || reduce || !("IntersectionObserver" in window)) return;
    els.forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.setAttribute("aria-label", el.textContent.trim());
      el.innerHTML = words.map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span></span>";
      }).join(" ");
    });
    root.classList.add("js-motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 8. Cartes « Aujourd'hui / Avec moi » ---------- */
  function initPains() {
    var cards = document.querySelectorAll("[data-pain]");
    cards.forEach(function (card) {
      var btns = card.querySelectorAll("[data-view]");
      var before = card.querySelector(".pain-before"), after = card.querySelector(".pain-after");
      function set(view) {
        var isAfter = view === "after";
        card.classList.toggle("is-after", isAfter);
        btns.forEach(function (b) {
          var on = b.getAttribute("data-view") === view;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        before.setAttribute("aria-hidden", isAfter ? "true" : "false");
        after.setAttribute("aria-hidden", isAfter ? "false" : "true");
        card._manual = true;
      }
      btns.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-view")); }); });
      card._set = set;
    });
    // Démonstration : chaque carte bascule seule une fois visible, si personne n'y a touché.
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var card = e.target;
        window.setTimeout(function () { if (!card._manual) { card._set("after"); card._manual = false; } }, 1600);
      });
    }, { threshold: 0.6 });
    cards.forEach(function (c) { io.observe(c); });
  }

  /* ---------- 9. Maquettes de services qui s'animent à l'écran ---------- */
  function initMocks() {
    var mocks = document.querySelectorAll(".svc-card");
    mocks.forEach(function (card) {
      onceVisible(card, function () {
        card.classList.add("is-live");
        card.querySelectorAll("[data-count]").forEach(countUp);
      }, 0.35);
    });
  }

  /* ---------- 10. Frise de la méthode ---------- */
  function initTimeline() {
    var tl = document.querySelector("[data-timeline]");
    if (!tl) return;
    var line = tl.querySelector(".tl-line i");
    var steps = tl.querySelectorAll(".tl-step");
    var update = function () {
      var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      var k = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      line.style.setProperty("--fill", Math.round(k * 100) + "%");
      steps.forEach(function (s) { s.classList.toggle("is-on", s.getBoundingClientRect().top < mid); });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ---------- 11. Onglets des tarifs (pilule qui coulisse) ---------- */
  function initTabs() {
    var list = document.querySelector("[data-tabs]");
    if (!list) return;
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
    var ind = list.querySelector(".tab-ind");
    function place(t) { ind.style.width = t.offsetWidth + "px"; ind.style.transform = "translateX(" + t.offsetLeft + "px)"; }
    function select(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
      place(t);
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
    window.addEventListener("resize", function () { place(list.querySelector(".is-on")); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(list.querySelector(".is-on")); });
    place(list.querySelector(".is-on"));
    // Une offre présélectionnée depuis un service ouvre le bon onglet du formulaire, pas des tarifs : rien à faire ici.
  }

  /* ---------- 12. Curseur personnalisé (souris uniquement) ---------- */
  function initCursor() {
    var c = document.querySelector(".cursor");
    if (!c || reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var ring = c.querySelector(".cursor-ring"), dot = c.querySelector(".cursor-dot");
    var x = -100, y = -100, rx = -100, ry = -100;
    document.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      c.classList.add("on");
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      c.classList.toggle("hover", !!(e.target.closest && e.target.closest("a,button,select,summary,label.choice")));
    }, { passive: true });
    document.addEventListener("pointerleave", function () { c.classList.remove("on"); });
    (function loop() {
      rx += (x - rx) * 0.15; ry += (y - ry) * 0.15;
      ring.style.transform = "translate(" + rx + "px," + ry + "px)";
      requestAnimationFrame(loop);
    })();
  }

  function init() {
    initReveal();
    initHeader();
    initMobileMenu();
    initStepper();
    initWidgets();
    initGeo();
    initSplit();
    initPains();
    initMocks();
    initTimeline();
    initTabs();
    initCursor();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
