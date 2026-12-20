/* NAFIS — comportements du site public : en-tête, préférences, Living World,
   catalogue dynamique, simulateur de devis et formulaires.
   Aucune bibliothèque externe ; aucun suivi individuel ; respect du mouvement réduit. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var API = typeof window.BUSINESS_OS_URL === "string" ? window.BUSINESS_OS_URL.trim().replace(/\/+$/, "") : "";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || doc.dataset.motion === "off";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(key, value) { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; } }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function timeout(promise, ms) {
    return Promise.race([promise, new Promise(function (_, reject) { setTimeout(function () { reject(new Error("timeout")); }, ms); })]);
  }
  function euros(cents) {
    return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 });
  }
  var UNIT = { forfait: "", mois: " / mois", jour: " / jour", heure: " / heure" };

  /* ---------------------------- En-tête et navigation ---------------------------- */
  var header = $(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  var menuBtn = $(".menu-btn");
  var nav = $("#nav");
  if (menuBtn && nav) {
    var setMenuOpen = function (open) {
      nav.setAttribute("data-open", String(open));
      menuBtn.setAttribute("aria-expanded", String(open));
      if (header) header.setAttribute("data-menu-open", String(open));
    };
    menuBtn.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") !== "true";
      setMenuOpen(open);
      if (open) { var first = $("a", nav); if (first) first.focus(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------ Préférences ------------------------------ */
  var themeSel = $("#pref-theme");
  if (themeSel) {
    themeSel.value = doc.dataset.theme || "light";
    themeSel.addEventListener("change", function () { doc.dataset.theme = themeSel.value; store("nafis-theme", themeSel.value); });
  }
  var motionBtn = $("#pref-motion");
  if (motionBtn) {
    var paint = function () { motionBtn.setAttribute("aria-pressed", String(doc.dataset.motion === "off")); };
    paint();
    motionBtn.addEventListener("click", function () {
      doc.dataset.motion = doc.dataset.motion === "off" ? "on" : "off";
      store("nafis-motion", doc.dataset.motion);
      paint();
    });
  }

  /* ------------------------------ Apparitions ------------------------------ */
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $all(".reveal").forEach(function (n) { io.observe(n); });
  } else {
    $all(".reveal").forEach(function (n) { n.classList.add("in"); });
  }

  /* ================================ Living World ================================ */
  var world = $(".world");

  /** Position du soleil (algorithme NOAA simplifié) : élévation en degrés. */
  function sunElevation(date, lat, lon) {
    var rad = Math.PI / 180;
    var day = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5;
    var hour = date.getUTCHours() + date.getUTCMinutes() / 60;
    var g = (2 * Math.PI / 365) * (day - 1 + (hour - 12) / 24);
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var tst = hour * 60 + eqt + 4 * lon;
    var ha = (tst / 4 - 180) * rad;
    var cosz = Math.sin(lat * rad) * Math.sin(decl) + Math.cos(lat * rad) * Math.cos(decl) * Math.cos(ha);
    return { elevation: 90 - Math.acos(Math.max(-1, Math.min(1, cosz))) / rad, hourAngle: ha / rad };
  }

  /** Phase de lumière : aube, jour, crépuscule, nuit — d'après le soleil, sinon l'heure locale. */
  function lightPhase(date, ctx) {
    if (ctx && typeof ctx.lat === "number" && typeof ctx.lon === "number") {
      var s = sunElevation(date, ctx.lat, ctx.lon);
      if (s.elevation > 6) return { phase: "day", sun: s };
      if (s.elevation > -6) return { phase: s.hourAngle < 0 ? "dawn" : "dusk", sun: s };
      return { phase: "night", sun: s };
    }
    var h = date.getHours();
    return { phase: h < 6 || h >= 21 ? "night" : h < 8 ? "dawn" : h >= 18 ? "dusk" : "day", sun: null };
  }

  function season(date, lat) {
    var m = date.getMonth();
    var north = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
    if (typeof lat === "number" && lat < 0) return { winter: "summer", summer: "winter", spring: "autumn", autumn: "spring" }[north];
    return north;
  }

  var PHASE_FR = { dawn: "aube", day: "jour", dusk: "crépuscule", night: "nuit" };
  var SEASON_FR = { winter: "hiver", spring: "printemps", summer: "été", autumn: "automne" };
  /** Codes MET Norway → libellé et famille d'effet. */
  function weatherLabel(code) {
    var c = String(code || "").replace(/_(day|night|polartwilight)$/, "");
    if (/thunder/.test(c)) return { fr: "orageux", fx: "rain" };
    if (/snow/.test(c)) return { fr: "neige", fx: "snow" };
    if (/sleet/.test(c)) return { fr: "neige fondue", fx: "rain" };
    if (/rain/.test(c)) return { fr: /light/.test(c) ? "faible pluie" : "pluie", fx: "rain" };
    if (/fog/.test(c)) return { fr: "brouillard", fx: "fog" };
    if (/cloudy/.test(c)) return { fr: "couvert", fx: "cloud" };
    if (/partlycloudy/.test(c)) return { fr: "éclaircies", fx: "cloud" };
    if (/fair/.test(c)) return { fr: "peu nuageux", fx: null };
    if (/clearsky/.test(c)) return { fr: "dégagé", fx: null };
    return null;
  }

  var SKY = {
    dawn: ["#d9dde3", "#f1e4d6"],
    day: [null, "#f8f7f4"],
    dusk: ["#2a3347", "#7a5e63"],
    night: ["#0c1219", "#18222d"],
  };

  /** Scène universelle dessinée (aucune photographie sans licence vérifiée). */
  function drawScene(light, wx) {
    var accent = getComputedStyle(doc).getPropertyValue("--accent").trim() || "#254f70";
    var surface = getComputedStyle(doc).getPropertyValue("--accent-surface").trim() || "#eff7fc";
    var top = SKY[light.phase][0] || surface;
    var bottom = SKY[light.phase][1];
    var dark = light.phase === "night" || light.phase === "dusk";
    var line = dark ? "rgba(248,247,244,0.16)" : "rgba(17,24,32,0.12)";
    var W = 1600, H = 900;
    // Astre : hauteur selon l'élévation réelle, position selon l'angle horaire.
    var ex = 0.68, ey = 0.32;
    if (light.sun) {
      ex = 0.5 + Math.max(-0.42, Math.min(0.42, light.sun.hourAngle / 180));
      ey = light.phase === "night" ? 0.22 : 0.72 - Math.max(0, Math.min(1, (light.sun.elevation + 6) / 60)) * 0.55;
    }
    var astro = light.phase === "night"
      ? '<circle cx="' + ex * W + '" cy="' + ey * H + '" r="26" fill="#e9ecf0" opacity="0.85"/><circle cx="' + (ex * W + 11) + '" cy="' + (ey * H - 6) + '" r="24" fill="' + top + '"/>'
      : '<circle cx="' + ex * W + '" cy="' + ey * H + '" r="' + (light.phase === "day" ? 34 : 44) + '" fill="' + (light.phase === "day" ? "#fff6e5" : "#f3c9a1") + '" opacity="' + (wx && wx.fx === "cloud" ? 0.35 : 0.9) + '"/>';
    // Ligne d'horizon architecturale abstraite : pas de monument présenté comme réel.
    var skyline = "";
    var x = 0, i = 0;
    var seed = [7, 3, 11, 5, 9, 2, 13, 6, 4, 10, 8, 12];
    while (x < W) {
      var w = 60 + seed[i % 12] * 9, h = 70 + seed[(i + 5) % 12] * 18;
      skyline += '<rect x="' + x + '" y="' + (H - 160 - h) + '" width="' + (w - 10) + '" height="' + (h + 160) + '" fill="none" stroke="' + line + '"/>';
      x += w; i++;
    }
    var fx = "";
    if (!reduced && wx && wx.fx === "rain") {
      for (var r = 0; r < 70; r++) fx += '<line x1="' + ((r * 97) % W) + '" y1="' + ((r * 53) % H) + '" x2="' + ((r * 97) % W - 6) + '" y2="' + ((r * 53) % H + 22) + '" stroke="' + line + '" class="drop" style="animation-delay:-' + ((r % 10) / 10) + 's"/>';
    }
    if (!reduced && wx && wx.fx === "snow") {
      for (var f = 0; f < 60; f++) fx += '<circle cx="' + ((f * 131) % W) + '" cy="' + ((f * 71) % H) + '" r="2" fill="' + (dark ? "#f3f2ee" : "#ffffff") + '" opacity="0.8" class="flake" style="animation-delay:-' + (f % 12) + 's"/>';
    }
    var fog = wx && (wx.fx === "fog" || wx.fx === "cloud") ? '<rect width="' + W + '" height="' + H + '" fill="' + (dark ? "#18222d" : "#ffffff") + '" opacity="' + (wx.fx === "fog" ? 0.35 : 0.18) + '"/>' : "";
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + bottom + '"/></linearGradient>' +
      '<style>.drop{animation:fall 1s linear infinite}.flake{animation:drift 12s linear infinite}@keyframes fall{to{transform:translate(-12px,60px)}}@keyframes drift{to{transform:translate(30px,120px)}}</style></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#sky)"/>' + astro + fog + '<g>' + skyline + '</g>' +
      '<line x1="0" y1="' + (H - 1) + '" x2="' + W + '" y2="' + (H - 1) + '" stroke="' + accent + '" stroke-width="3" opacity="0.5"/>' + fx + "</svg>";
  }

  function renderWorld(ctx, wx, scenes) {
    if (!world) return;
    var now = new Date();
    var personal = store("nafis-world") !== "off";
    var c = personal ? ctx : null;
    var light = lightPhase(now, c);
    var wlabel = personal && wx ? weatherLabel(wx.symbol) : null;
    world.dataset.light = light.phase;
    // Une seule scène : photographie publiée et licenciée pour cette ville et cette phase, sinon scène dessinée.
    var holder = $(".world-scene", world);
    var credit = $(".world-credit", world);
    var scene = (scenes || []).filter(function (s) {
      return s.published && s.license && s.license.verified && c && s.city === c.cityId && s.phases.indexOf(light.phase) >= 0;
    })[0];
    if (scene) {
      holder.innerHTML = "";
      var img = el("img", { class: "world-photo", src: scene.src, alt: scene.alt || "", decoding: "async", fetchpriority: "high" });
      if (scene.srcset) img.setAttribute("srcset", scene.srcset);
      holder.appendChild(img);
      if (credit) credit.textContent = scene.credit || "";
    } else {
      holder.innerHTML = drawScene(light, wlabel);
      if (credit) credit.textContent = "";
    }
    // Contexte discret : ville approximative, date, moment, saison, météo si fiable.
    var parts = [];
    if (c && c.city) parts.push(c.city);
    parts.push(now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
    parts.push(PHASE_FR[light.phase]);
    parts.push(SEASON_FR[season(now, c && c.lat)]);
    if (wlabel && typeof wx.temperature === "number") parts.push(Math.round(wx.temperature) + " °C, " + wlabel.fr);
    var ctxNode = $(".world-context", world);
    if (ctxNode) {
      ctxNode.innerHTML = "";
      ctxNode.appendChild(document.createTextNode(parts.join(" · ")));
      if (wlabel) ctxNode.appendChild(el("span", { class: "sr-only", text: " (prévision MET Norway)" }));
      ctxNode.appendChild(el("br"));
      var toggle = el("button", { type: "button", text: personal ? "Ambiance neutre" : "Ambiance selon votre lieu" });
      toggle.addEventListener("click", function () {
        store("nafis-world", personal ? "off" : "on");
        renderWorld(ctx, wx, scenes);
      });
      ctxNode.appendChild(toggle);
    }
  }

  if (world) {
    renderWorld(null, null, []); // rendu immédiat (heure locale), sans attendre le réseau
    var ctxP = timeout(fetch("/api/contexte", { headers: { Accept: "application/json" } }).then(function (r) { return r.ok ? r.json() : null; }), 2500).catch(function () { return null; });
    var scenesP = timeout(fetch("data/scenes.json").then(function (r) { return r.ok ? r.json() : { scenes: [] }; }), 2500).catch(function () { return { scenes: [] }; });
    Promise.all([ctxP, scenesP]).then(function (res) {
      var ctx = res[0], scenes = (res[1] && res[1].scenes) || [];
      if (!ctx) return renderWorld(null, null, scenes);
      renderWorld(ctx, null, scenes);
      if (typeof ctx.lat !== "number" || store("nafis-world") === "off") return;
      timeout(fetch("/api/meteo?lat=" + ctx.lat.toFixed(1) + "&lon=" + ctx.lon.toFixed(1)).then(function (r) { return r.ok ? r.json() : null; }), 3500)
        .then(function (wx) { if (wx) renderWorld(ctx, wx, scenes); })
        .catch(function () { /* météo indisponible : information masquée */ });
      // Changement de phase réel : nouveau rendu toutes les 5 minutes, onglet visible uniquement.
      setInterval(function () { if (!document.hidden) renderWorld(ctx, null, scenes); }, 300000);
    });
  }

  /* ============================== Catalogue ============================== */
  var catalogueP = null;
  function loadCatalogue() {
    if (catalogueP) return catalogueP;
    var loadLocal = function () {
      return fetch("data/catalogue.json").then(function (r) { return r.json(); }).then(function (c) { c.live = false; return c; });
    };
    if (!API) {
      catalogueP = loadLocal();
      return catalogueP;
    }
    catalogueP = timeout(fetch(API + "/api/public/catalogue", { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("catalogue " + r.status);
      return r.json();
    }), 4000).then(function (c) { c.live = true; return c; }).catch(loadLocal);
    return catalogueP;
  }
  function priceText(s) {
    if (s.priceFromCents === null || s.priceFromCents === undefined) return "Sur devis";
    if (s.priceFromCents === 0) return "Offert";
    return (s.priceLabel ? s.priceLabel : "dès " + euros(s.priceFromCents)) + UNIT[s.priceUnit || "forfait"];
  }

  var offersNode = $("#offers");
  if (offersNode) {
    loadCatalogue().then(function (cat) {
      var limit = Number(offersNode.dataset.limit || 0);
      offersNode.innerHTML = "";
      cat.activities.forEach(function (a) {
        var services = limit ? a.services.slice(0, limit) : a.services;
        var grid = el("div", { class: "services" });
        services.forEach(function (s) {
          var card = el("article", { class: "service" }, [
            el("h3", { class: "h3", text: s.name }),
            el("p", { class: "price", text: priceText(s) }),
            s.summary ? el("p", { text: s.summary }) : null,
            s.deliverables && s.deliverables.length ? el("ul", {}, s.deliverables.map(function (d) { return el("li", { text: d }); })) : null,
            el("a", { class: "cta", href: "devis.html?prestation=" + encodeURIComponent(s.slug), text: s.priceFromCents === null ? "Cadrer ce projet →" : "Estimer ce projet →" }),
          ]);
          grid.appendChild(card);
        });
        offersNode.appendChild(el("section", { "aria-label": a.name }, [
          el("div", { class: "activity-head" }, [el("h2", { class: "h2", text: a.name }), a.summary ? el("p", { class: "muted measure", text: a.summary }) : null]),
          grid,
        ]));
      });
      var meta = $("#catalogue-meta");
      if (meta) meta.textContent = cat.live
        ? "Tarifs indicatifs — catalogue version " + cat.version + ", publié le " + new Date(cat.publishedAt).toLocaleDateString("fr-FR") + "."
        : "Tarifs indicatifs publiés sur ce site ; le devis final précise le montant et la TVA applicable.";
    });
  }

  /* ============================ Simulateur de devis ============================ */
  var sim = $("#simulator");
  if (sim) {
    loadCatalogue().then(function (cat) {
      var all = [];
      cat.activities.forEach(function (a) { a.services.forEach(function (s) { all.push({ a: a, s: s }); }); });
      var wanted = new URLSearchParams(location.search).get("prestation");
      var list = $("#sim-services");
      list.innerHTML = "";
      all.forEach(function (x, i) {
        var input = el("input", { type: "radio", name: "service", value: x.s.slug });
        if ((wanted && wanted === x.s.slug) || (!wanted && i === 0)) input.checked = true;
        list.appendChild(el("label", { class: "choice" }, [input, el("span", {}, [el("strong", { text: x.s.name }), el("br"), el("span", { class: "muted", text: x.a.name })]), el("span", { class: "p", text: priceText(x.s) })]));
      });
      var opts = $("#sim-options");
      function current() { var r = $("input[name=service]:checked", sim); return all.filter(function (x) { return r && x.s.slug === r.value; })[0]; }
      function renderOptions() {
        var x = current();
        opts.innerHTML = "";
        var o = (x && x.s.options) || [];
        $("#sim-options-set").hidden = !o.length;
        o.forEach(function (op) {
          opts.appendChild(el("label", { class: "choice" }, [el("input", { type: "checkbox", name: "option", value: op.key }), el("span", { text: op.label }), el("span", { class: "p", text: "+ " + euros(op.priceCents) + UNIT[op.unit || x.s.priceUnit || "forfait"] })]));
        });
        renderTotal();
      }
      function renderTotal() {
        var x = current();
        if (!x) return;
        var lines = $("#sim-lines");
        lines.innerHTML = "";
        var totals = {};
        function add(label, cents, unit) {
          lines.appendChild(el("div", { class: "total-line" }, [el("span", { text: label }), el("span", { text: cents === null ? "sur devis" : euros(cents) + UNIT[unit] })]));
          if (cents !== null) totals[unit] = (totals[unit] || 0) + cents;
        }
        add(x.s.name, x.s.priceFromCents === undefined ? null : x.s.priceFromCents, x.s.priceUnit || "forfait");
        $all("input[name=option]:checked", sim).forEach(function (c) {
          var op = x.s.options.filter(function (o) { return o.key === c.value; })[0];
          if (op) add(op.label, op.priceCents, op.unit || x.s.priceUnit || "forfait");
        });
        var keys = Object.keys(totals);
        $("#sim-total").textContent = x.s.priceFromCents === null
          ? "Sur devis"
          : keys.map(function (u) { return (x.s.priceLabel && u === (x.s.priceUnit || "forfait") && !$all("input[name=option]:checked", sim).length ? x.s.priceLabel : "dès " + euros(totals[u])) + UNIT[u]; }).join(" + ");
      }
      sim.addEventListener("change", function (e) { if (e.target.name === "service") renderOptions(); else renderTotal(); });
      renderOptions();
      sim.dataset.live = String(cat.live);
    });
  }

  /* =============================== Formulaires =============================== */
  $all("form[data-lead]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $(".status-msg", form);
      var btn = $("button[type=submit]", form);
      var f = new FormData(form);
      var payload = {
        source_site: "nafis",
        full_name: String(f.get("full_name") || "").trim(),
        email: String(f.get("email") || "").trim(),
        phone: String(f.get("phone") || "").trim() || undefined,
        company: String(f.get("company") || "").trim() || undefined,
        website_url: String(f.get("website_url") || "").trim() || undefined,
        service_interest: String(f.get("service_interest") || "autre"),
        message: String(f.get("message") || "").trim(),
        website_hp: String(f.get("website_hp") || ""),
      };
      if (sim && form.closest("#devis")) {
        var r = $("input[name=service]:checked", sim);
        var keys = $all("input[name=option]:checked", sim).map(function (c) { return c.value; });
        var summary = "Simulation : " + (r ? r.parentNode.querySelector("strong").textContent : "") + (keys.length ? " + " + keys.join(", ") : "") + " — " + $("#sim-total").textContent;
        payload.message = (payload.message ? payload.message + "\n\n" : "") + summary;
        // Le prix est recalculé par le serveur depuis le catalogue publié (seulement si le catalogue en ligne a servi).
        if (sim.dataset.live === "true" && r) payload.quote = { service_slug: r.value, option_keys: keys };
      }
      if (payload.full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
        status.dataset.kind = "error";
        status.textContent = "Indiquez votre nom et une adresse email valide.";
        return;
      }
      btn.disabled = true;
      status.dataset.kind = "";
      status.textContent = "Envoi en cours…";
      var submitPromise;
      if (API) {
        submitPromise = timeout(fetch(API + "/api/public/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        }), 10000).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (j) {
            if (!res.ok || !j || j.ok !== true || j.error) {
              throw new Error((j && j.error) || "La réception de votre demande n’a pas été confirmée");
            }
            return j;
          });
        });
      } else {
        var formName = form.getAttribute("name") || "contact";
        var encoded = new URLSearchParams();
        encoded.append("form-name", formName);
        Object.keys(payload).forEach(function (k) {
          if (payload[k] !== undefined && payload[k] !== null && typeof payload[k] !== "object") {
            encoded.append(k, String(payload[k]));
          }
        });
        submitPromise = timeout(fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: encoded.toString(),
        }), 10000).then(function (res) {
          if (!res.ok) throw new Error("La réception de votre demande n’a pas été confirmée");
          return { ok: true, fallback: "netlify" };
        });
      }
      submitPromise.then(function () {
        status.dataset.kind = "ok";
        status.textContent = "Merci, votre demande est bien arrivée. Réponse sous un jour ouvré.";
        form.reset();
      }).catch(function (err) {
        status.dataset.kind = "error";
        status.textContent = (err && err.message && err.message !== "timeout" ? err.message + ". " : "") + "Vous pouvez aussi écrire à soufiane.erd@gmail.com.";
      }).then(function () { btn.disabled = false; });
    });
  });

  /* ============================== Réalisations ============================== */
  var filters = $all(".work-filters .chip");
  filters.forEach(function (chip) {
    chip.addEventListener("click", function () {
      filters.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      var k = chip.dataset.filter;
      $all(".work li").forEach(function (li) { li.hidden = k !== "all" && li.dataset.kind !== k; });
    });
  });
})();
