/* Site Public v2 — Navigation, thèmes clair/sombre, directions, catalogue dynamique,
   simulateur de devis, formulaires hybrides (Business OS API + Netlify Forms), filtres & espace client. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var API = typeof window.BUSINESS_OS_URL === "string" ? window.BUSINESS_OS_URL.trim().replace(/\/+$/, "") : "";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) {
      return null;
    }
  }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }
  function timeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (_, reject) { setTimeout(function () { reject(new Error("timeout")); }, ms); })
    ]);
  }
  function euros(cents) {
    return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 });
  }
  var UNIT = { forfait: "", mois: " / mois", jour: " / jour", heure: " / heure" };

  /* ============================ Thème & Direction ============================ */
  var themeBtn = $("[data-theme-toggle]");
  var themeSel = $("#pref-theme");
  var dirSel = $("#pref-direction");

  function resolveTheme(mode) {
    if (mode === "system") {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    return mode === "light" ? "light" : "dark";
  }

  function applyTheme(mode) {
    var effective = resolveTheme(mode);
    doc.dataset.theme = effective;
    doc.dataset.themeMode = mode;
    store("agency-theme-v3", mode);
    if (themeSel) themeSel.value = mode;
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", effective === "dark" ? "Passer en thème clair" : "Passer en thème sombre");
      themeBtn.setAttribute("title", effective === "dark" ? "Thème clair" : "Thème sombre");
      var ico = themeBtn.querySelector("[data-theme-ico]");
      if (ico) ico.textContent = effective === "dark" ? "☀" : "☾";
    }
    document.dispatchEvent(new CustomEvent("site:theme-change", { detail: { theme: effective } }));
  }

  function applyDirection(dir) {
    var clean = /^(obsidian|daylight|swiss)$/.test(dir) ? dir : "obsidian";
    doc.dataset.direction = clean;
    store("site-direction", clean);
    if (dirSel) dirSel.value = clean;
  }

  var qs = new URLSearchParams(location.search);
  if (qs.get("direction")) applyDirection(qs.get("direction"));
  else if (dirSel) dirSel.value = doc.dataset.direction || "obsidian";

  if (qs.get("theme")) applyTheme(qs.get("theme"));
  else applyTheme(store("agency-theme-v3") || doc.dataset.theme || "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      applyTheme(doc.dataset.theme === "dark" ? "light" : "dark");
    });
  }
  if (themeSel) {
    themeSel.addEventListener("change", function () { applyTheme(themeSel.value); });
  }
  if (dirSel) {
    dirSel.addEventListener("change", function () { applyDirection(dirSel.value); });
  }

  var motionBtn = $("#pref-motion");
  if (motionBtn) {
    var paintMotion = function () { motionBtn.setAttribute("aria-pressed", String(doc.dataset.motion === "off")); };
    paintMotion();
    motionBtn.addEventListener("click", function () {
      doc.dataset.motion = doc.dataset.motion === "off" ? "on" : "off";
      store("site-motion", doc.dataset.motion);
      paintMotion();
    });
  }

  /* ============================ Navigation Mobile ============================ */
  var header = $(".site-header");
  var menuBtn = $(".menu-btn");
  var nav = $("#nav");
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.setAttribute("data-open", String(open));
      menuBtn.setAttribute("aria-expanded", String(open));
      if (header) header.setAttribute("data-menu-open", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    menuBtn.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") !== "true";
      setMenu(open);
      if (open) {
        var first = $("a", nav);
        if (first) first.focus();
      }
    });
    $all("a", nav).forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ============================ Apparitions ============================ */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || doc.dataset.motion === "off";
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $all(".reveal").forEach(function (n) { io.observe(n); });
  } else {
    $all(".reveal").forEach(function (n) { n.classList.add("in"); });
  }

  /* ============================ Onglets Profils ============================ */
  var profileTabs = $all("[data-profile-tab]");
  var profilePanels = $all("[data-profile-panel]");
  profileTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var id = tab.getAttribute("data-profile-tab");
      profileTabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      profilePanels.forEach(function (p) { p.hidden = p.getAttribute("data-profile-panel") !== id; });
    });
  });

  /* ============================ Espace Client ============================ */
  var clientModal = $("#client-space-modal");
  $all("[data-client-space]").forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      if (!clientModal) return;
      e.preventDefault();
      clientModal.hidden = false;
      var close = $("[data-modal-close]", clientModal);
      if (close) close.focus();
    });
  });
  if (clientModal) {
    $all("[data-modal-close]", clientModal).forEach(function (btn) {
      btn.addEventListener("click", function () { clientModal.hidden = true; });
    });
    clientModal.addEventListener("click", function (e) {
      if (e.target === clientModal) clientModal.hidden = true;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !clientModal.hidden) clientModal.hidden = true;
    });
  }

  /* ============================ Filtres Réalisations ============================ */
  var projChips = $all("[data-proj-filter]");
  projChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      projChips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      var filter = chip.getAttribute("data-proj-filter");
      $all(".project-card").forEach(function (card) {
        var match = filter === "all" || card.dataset.kind === filter || card.dataset.pole === filter;
        card.hidden = !match;
      });
    });
  });

  /* ============================ Catalogue Dynamique ============================ */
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
    if (s.priceFromCents === null || s.priceFromCents === undefined) return s.priceLabel || "Sur devis";
    if (s.priceFromCents === 0) return s.priceLabel || "Offert";
    return (s.priceLabel ? s.priceLabel : "dès " + euros(s.priceFromCents)) + UNIT[s.priceUnit || "forfait"];
  }

  var offersNode = $("#offers");
  if (offersNode) {
    loadCatalogue().then(function (cat) {
      var limitActs = Number(offersNode.dataset.limitActivities || 0);
      var limitPer = Number(offersNode.dataset.limit || 0);
      offersNode.innerHTML = "";
      var acts = limitActs ? cat.activities.slice(0, limitActs) : cat.activities;
      acts.forEach(function (a) {
        var services = limitPer ? a.services.slice(0, limitPer) : a.services;
        var grid = el("div", { class: "offers-grid" });
        services.forEach(function (s) {
          var card = el("article", { class: "offer-card" }, [
            el("div", { class: "pole-top" }, [
              el("span", { class: "status-pill", "data-s": s.status || "available", text: s.status === "on-study" ? "Sur demande" : s.status === "partner" ? "Convention" : "Disponible" }),
              el("span", { class: "pole-code", text: s.priceUnit === "mois" ? "Récurrent" : "Forfait" })
            ]),
            el("h3", { text: s.name }),
            el("p", { class: "offer-price", text: priceText(s) }),
            s.summary ? el("p", { text: s.summary }) : null,
            s.deliverables && s.deliverables.length
              ? el("ul", {}, s.deliverables.map(function (d) { return el("li", { text: d }); }))
              : null,
            el("a", {
              class: "btn secondary sm offer-cta",
              href: "devis.html?prestation=" + encodeURIComponent(s.slug),
              text: s.priceFromCents === null ? "Cadrer sur devis →" : "Simuler ce projet →"
            })
          ]);
          grid.appendChild(card);
        });
        offersNode.appendChild(el("div", { class: "activity-block" }, [
          el("h2", { class: "activity-title", text: a.name }),
          a.summary ? el("p", { class: "activity-summary", text: a.summary }) : null,
          grid
        ]));
      });
      var meta = $("#catalogue-meta");
      if (meta) {
        meta.textContent = cat.live
          ? "Tarifs autorisés — catalogue version " + cat.version + " publié le " + new Date(cat.publishedAt).toLocaleDateString("fr-FR") + "."
          : "Seuls les tarifs autorisés sont publiés ; toute prestation en cours de cadrage ou de validation est indiquée « Sur devis ».";
      }
    });
  }

  /* ============================ Simulateur de Devis ============================ */
  var sim = $("#simulator");
  if (sim) {
    loadCatalogue().then(function (cat) {
      var all = [];
      cat.activities.forEach(function (a) { a.services.forEach(function (s) { all.push({ a: a, s: s }); }); });
      var wanted = qs.get("prestation");
      var list = $("#sim-services");
      list.innerHTML = "";
      all.forEach(function (x, i) {
        var input = el("input", { type: "radio", name: "service", value: x.s.slug });
        if ((wanted && wanted === x.s.slug) || (!wanted && i === 0)) input.checked = true;
        list.appendChild(el("label", { class: "choice" }, [
          input,
          el("span", {}, [el("strong", { text: x.s.name }), el("br"), el("span", { class: "note", text: x.a.pole || x.a.name })]),
          el("span", { class: "p", text: priceText(x.s) })
        ]));
      });
      var opts = $("#sim-options");
      function current() {
        var r = $("input[name=service]:checked", sim);
        return all.filter(function (x) { return r && x.s.slug === r.value; })[0];
      }
      function renderOptions() {
        var x = current();
        opts.innerHTML = "";
        var o = (x && x.s.options) || [];
        var optSet = $("#sim-options-set");
        if (optSet) optSet.hidden = !o.length;
        o.forEach(function (op) {
          opts.appendChild(el("label", { class: "choice" }, [
            el("input", { type: "checkbox", name: "option", value: op.key }),
            el("span", { text: op.label }),
            el("span", { class: "p", text: "+ " + euros(op.priceCents) + UNIT[op.unit || x.s.priceUnit || "forfait"] })
          ]));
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
          lines.appendChild(el("div", { class: "total-line" }, [
            el("span", { text: label }),
            el("span", { text: cents === null ? "Sur devis" : (cents === 0 ? "Offert" : euros(cents) + UNIT[unit]) })
          ]));
          if (cents !== null) totals[unit] = (totals[unit] || 0) + cents;
        }
        add(x.s.name, x.s.priceFromCents === undefined ? null : x.s.priceFromCents, x.s.priceUnit || "forfait");
        $all("input[name=option]:checked", sim).forEach(function (c) {
          var op = x.s.options.filter(function (o) { return o.key === c.value; })[0];
          if (op) add(op.label, op.priceCents, op.unit || x.s.priceUnit || "forfait");
        });
        var keys = Object.keys(totals);
        var checkedOpts = $all("input[name=option]:checked", sim).length;
        $("#sim-total").textContent = x.s.priceFromCents === null
          ? "Sur devis"
          : keys.map(function (u) {
              if (totals[u] === 0 && !checkedOpts) return "Offert";
              return (x.s.priceLabel && u === (x.s.priceUnit || "forfait") && !checkedOpts ? x.s.priceLabel : "dès " + euros(totals[u])) + UNIT[u];
            }).join(" + ");
        var hiddenInterest = $("#d-interest");
        if (hiddenInterest && x.s.serviceInterest) hiddenInterest.value = x.s.serviceInterest;
      }
      sim.addEventListener("change", function (e) {
        if (e.target.name === "service") renderOptions();
        else renderTotal();
      });
      renderOptions();
      sim.dataset.live = String(cat.live);
    });
  }

  /* ============================ Formulaires Hybrides (PR #5 + #6) ============================ */
  var sujetQs = qs.get("sujet");
  var interestSel = $("#c-interest");
  if (sujetQs && interestSel) {
    var map = { digital: "site-web", commerce: "whatsapp-sales", intelligence: "api-b2b", growth: "avis-google", "it-services": "audit-securite-rgpd" };
    if (map[sujetQs]) interestSel.value = map[sujetQs];
  }

  $all("form[data-lead]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $(".status-msg", form);
      var btn = $("button[type=submit]", form);
      var f = new FormData(form);
      var payload = {
        source_site: "portfolio",
        full_name: String(f.get("full_name") || "").trim(),
        email: String(f.get("email") || "").trim(),
        phone: String(f.get("phone") || "").trim() || undefined,
        company: String(f.get("company") || "").trim() || undefined,
        website_url: String(f.get("website_url") || "").trim() || undefined,
        service_interest: String(f.get("service_interest") || "autre"),
        message: String(f.get("message") || "").trim(),
        website_hp: String(f.get("website_hp") || "")
      };
      var timeline=String(f.get("timeline") || "").trim();
      if(timeline) payload.message += "\nÉchéance souhaitée : " + timeline;
      if (sim && form.closest("#devis")) {
        var r = $("input[name=service]:checked", sim);
        var keys = $all("input[name=option]:checked", sim).map(function (c) { return c.value; });
        var label = r ? r.parentNode.querySelector("strong").textContent : "";
        var summary = "Simulation : " + label + (keys.length ? " + " + keys.join(", ") : "") + " — " + $("#sim-total").textContent;
        payload.message = (payload.message ? payload.message + "\n\n" : "") + summary;
        if (sim.dataset.live === "true" && r) payload.quote = { service_slug: r.value, option_keys: keys };
      }
      if (payload.full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
        status.dataset.kind = "error";
        status.textContent = "Indiquez votre nom et une adresse email valide.";
        return;
      }
      if (!form.closest("#devis") && payload.message.length < 5) {
        status.dataset.kind = "error";
        status.textContent = "Ajoutez quelques mots pour décrire votre besoin.";
        return;
      }
      btn.disabled = true;
      status.dataset.kind = "";
      status.textContent = "Transmission de votre demande…";

      var submitPromise;
      if (API) {
        submitPromise = timeout(fetch(API + "/api/public/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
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
          body: encoded.toString()
        }), 10000).then(function (res) {
          if (!res.ok) throw new Error("La réception de votre demande n’a pas été confirmée");
          return { ok: true, fallback: "netlify" };
        });
      }

      submitPromise
        .then(function () {
          status.dataset.kind = "ok";
          status.textContent = "Merci, votre demande a bien été transmise. Réponse sous un jour ouvré.";
          form.reset();
        })
        .catch(function (err) {
          status.dataset.kind = "error";
          status.textContent = (err && err.message && err.message !== "timeout" ? err.message + ". " : "") + "Vous pouvez aussi écrire à soufiane.erd@gmail.com ou appeler le 07 66 16 80 39.";
        })
        .then(function () { btn.disabled = false; });
    });
  });

  var yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

