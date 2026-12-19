/* Living World v2 — Identité dynamique architecturale, solaire, saisonnière, météo & événementielle.
   Respect strict de la vie privée : aucune géolocalisation GPS sans consentement explicite ;
   fallback propre garanti hors ligne ou sans runtime Netlify. */
(function () {
  "use strict";

  var doc = document.documentElement;
  var root = document.querySelector("[data-living-world]");
  if (!root) return;

  var sceneEl = root.querySelector(".lw-scene");
  var badgeText = root.querySelector("[data-lw-summary]");
  var panel = root.querySelector("[data-lw-panel]");
  var toggleBtn = root.querySelector("[data-lw-toggle]");
  var consentBtn = root.querySelector("[data-lw-consent]");
  var resetBtn = root.querySelector("[data-lw-reset]");
  var statusEl = root.querySelector("[data-lw-status]");

  var CITIES = {
    metz: {
      name: "Metz",
      region: "Grand Est",
      landmark: "Cathédrale Saint-Étienne · Centre Pompidou-Metz · Porte des Allemands",
      lat: 49.12,
      lon: 6.18
    },
    nancy: {
      name: "Nancy",
      region: "Grand Est",
      landmark: "Place Stanislas · Arc Héré · Pavillons XVIIIe",
      lat: 48.69,
      lon: 6.18
    },
    strasbourg: {
      name: "Strasbourg",
      region: "Alsace",
      landmark: "Cathédrale Notre-Dame · Petite France",
      lat: 48.58,
      lon: 7.75
    },
    luxembourg: {
      name: "Luxembourg",
      region: "Grand-Duché",
      landmark: "Pont Adolphe · Plateau du Kirchberg",
      lat: 49.61,
      lon: 6.13
    },
    paris: {
      name: "Paris",
      region: "Île-de-France",
      landmark: "Tour Eiffel · Dôme des Invalides · Ponts de Seine",
      lat: 48.86,
      lon: 2.35
    },
    horizon: {
      name: "Horizon neutre",
      region: "Mode universel",
      landmark: "Architecture minimaliste sans localisation",
      lat: 49.0,
      lon: 6.0
    }
  };

  var PHASES = {
    dawn: { label: "Aube", top: "#172038", mid: "#4c3856", low: "#d8926a", accent: "#f59e0b", dark: true },
    day: { label: "Jour", top: "#0b1a36", mid: "#153666", low: "#38bdf8", accent: "#38bdf8", dark: true },
    dusk: { label: "Crépuscule", top: "#0e152b", mid: "#36254a", low: "#b85d63", accent: "#fb7185", dark: true },
    night: { label: "Nuit", top: "#03060d", mid: "#0a1326", low: "#172542", accent: "#60a5fa", dark: true }
  };

  var LIGHT_MODE_PHASES = {
    dawn: { label: "Aube", top: "#dce6f5", mid: "#f0dfd5", low: "#f7f8fb", accent: "#d97706", dark: false },
    day: { label: "Jour", top: "#dbeafe", mid: "#eff6ff", low: "#f8fafc", accent: "#2563eb", dark: false },
    dusk: { label: "Crépuscule", top: "#cbd5e1", mid: "#e2d5e8", low: "#f8f5f7", accent: "#7c3aed", dark: false },
    night: { label: "Nuit", top: "#090f1d", mid: "#13203b", low: "#1e293b", accent: "#60a5fa", dark: true }
  };

  var SEASONS = {
    spring: { label: "Printemps", tint: "#34d399" },
    summer: { label: "Été", tint: "#38bdf8" },
    autumn: { label: "Automne", tint: "#f59e0b" },
    winter: { label: "Hiver", tint: "#93c5fd" }
  };

  var WEATHERS = {
    clear: { label: "Ciel clair", fx: "none" },
    cloudy: { label: "Nuageux", fx: "cloud" },
    rain: { label: "Pluie", fx: "rain" },
    snow: { label: "Neige", fx: "snow" },
    fog: { label: "Brume", fx: "fog" }
  };

  var EVENTS = {
    standard: { label: "Standard", accent: null, glow: null },
    "winter-lights": { label: "Lumières d'hiver", accent: "#38bdf8", glow: "rgba(125,211,252,.36)" },
    "tech-launch": { label: "Rentrée Tech", accent: "#818cf8", glow: "rgba(129,140,248,.36)" },
    "cyber-week": { label: "Semaine Cyber", accent: "#10b981", glow: "rgba(16,185,129,.34)" },
    nocturne: { label: "Nocturne Studio", accent: "#c084fc", glow: "rgba(192,132,252,.34)" }
  };

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  }

  function isReduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches || doc.dataset.motion === "off";
  }

  function detectSeason(date) {
    var m = date.getMonth();
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }

  function sunElevation(date, lat, lon) {
    var rad = Math.PI / 180;
    var day = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5;
    var hour = date.getUTCHours() + date.getUTCMinutes() / 60;
    var g = (2 * Math.PI / 365) * (day - 1 + (hour - 12) / 24);
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
    var eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var tst = hour * 60 + eqt + 4 * lon;
    var ha = (tst / 4 - 180) * rad;
    var cosz = Math.sin(lat * rad) * Math.sin(decl) + Math.cos(lat * rad) * Math.cos(decl) * Math.cos(ha);
    return { elevation: 90 - Math.acos(Math.max(-1, Math.min(1, cosz))) / rad, hourAngle: ha / rad };
  }

  function detectPhase(date, city) {
    var s = sunElevation(date, city.lat, city.lon);
    if (s.elevation > 7) return { phase: "day", sun: s };
    if (s.elevation > -6) return { phase: s.hourAngle < 0 ? "dawn" : "dusk", sun: s };
    return { phase: "night", sun: s };
  }

  function nearestCity(lat, lon) {
    var best = "metz";
    var bestDist = Infinity;
    ["metz", "nancy", "strasbourg", "luxembourg", "paris"].forEach(function (id) {
      var c = CITIES[id];
      var d = Math.hypot(c.lat - lat, c.lon - lon);
      if (d < bestDist) {
        bestDist = d;
        best = id;
      }
    });
    return bestDist < 2.2 ? best : "horizon";
  }

  function mapMetSymbol(code) {
    var c = String(code || "").toLowerCase();
    if (/snow|sleet/.test(c)) return "snow";
    if (/rain|thunder/.test(c)) return "rain";
    if (/fog/.test(c)) return "fog";
    if (/cloud/.test(c)) return "cloudy";
    return "clear";
  }

  /* Silhouettes architecturales vectorielles reconnaissables (1600×720) */
  function monumentPath(cityId, fg, mid, lit) {
    var windows = lit ? '<g fill="#fde68a" opacity="0.65">' : '<g fill="none" opacity="0">';
    if (cityId === "metz") {
      return (
        /* Arrière-plan collines Moselle */
        '<path d="M0 570 Q320 520 680 555 T1600 540 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.55"/>' +
        /* Porte des Allemands (gauche) */
        '<path d="M110 610 V490 L132 455 L154 490 V520 H188 V475 L212 440 L236 475 V610 Z" fill="' + fg + '"/>' +
        /* Cathédrale Saint-Étienne (centre-gauche, nef + flèche de la Mutte) */
        '<path d="M430 610 V435 L455 415 V380 L470 300 L485 380 V415 H555 V395 L575 370 L595 395 V435 H650 V610 Z" fill="' + fg + '"/>' +
        '<path d="M470 250 L474 302 H466 Z" fill="' + fg + '"/>' +
        /* Centre Pompidou-Metz (droite — toit organique ondulant + flèche centrale) */
        '<path d="M980 610 V525 Q1060 475 1140 505 Q1210 430 1280 505 Q1360 475 1440 525 V610 Z" fill="' + fg + '"/>' +
        '<path d="M1206 378 L1214 378 L1217 485 L1203 485 Z" fill="' + fg + '"/>' +
        /* Ligne d'immeubles lorrains */
        '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>' +
        windows +
        '<rect x="462" y="450" width="8" height="24" rx="4"/><rect x="486" y="450" width="8" height="24" rx="4"/><rect x="510" y="450" width="8" height="24" rx="4"/>' +
        '<rect x="1080" y="540" width="44" height="10" rx="2"/><rect x="1185" y="535" width="52" height="12" rx="2"/><rect x="1300" y="542" width="42" height="10" rx="2"/>' +
        '<rect x="195" y="505" width="7" height="14" rx="2"/><rect x="215" y="505" width="7" height="14" rx="2"/>' +
        "</g>"
      );
    }
    if (cityId === "nancy") {
      return (
        '<path d="M0 575 Q450 535 900 560 T1600 545 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.5"/>' +
        /* Pavillon gauche Place Stanislas */
        '<path d="M130 610 V460 H350 V610 Z M150 460 L240 420 L330 460 Z" fill="' + fg + '"/>' +
        /* Arc Héré (centre) */
        '<path d="M650 610 V455 H715 V545 Q750 500 785 545 V455 H850 V610 Z M635 455 H865 V432 H635 Z M738 432 V398 H762 V432 Z" fill="' + fg + '"/>' +
        /* Grilles dorées symboliques */
        '<path d="M350 610 V515 Q495 475 650 515 V610" fill="none" stroke="' + (lit ? "#f59e0b" : fg) + '" stroke-width="3" opacity="0.7"/>' +
        '<path d="M850 610 V515 Q1000 475 1150 515 V610" fill="none" stroke="' + (lit ? "#f59e0b" : fg) + '" stroke-width="3" opacity="0.7"/>' +
        /* Hôtel de Ville Nancy (droite) */
        '<path d="M1150 610 V445 H1460 V610 Z M1255 445 L1305 405 L1355 445 Z" fill="' + fg + '"/>' +
        '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>' +
        windows +
        '<rect x="175" y="490" width="12" height="22"/><rect x="215" y="490" width="12" height="22"/><rect x="255" y="490" width="12" height="22"/><rect x="295" y="490" width="12" height="22"/>' +
        '<rect x="1195" y="480" width="14" height="24"/><rect x="1245" y="480" width="14" height="24"/><rect x="1345" y="480" width="14" height="24"/><rect x="1395" y="480" width="14" height="24"/>' +
        "</g>"
      );
    }
    if (cityId === "strasbourg") {
      return (
        '<path d="M0 570 Q400 530 820 558 T1600 540 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.5"/>' +
        /* Maisons à colombages Petite France */
        '<path d="M110 610 V505 L165 448 L220 505 V610 Z M230 610 V495 L295 432 L360 495 V610 Z M370 610 V515 L425 465 L480 515 V610 Z" fill="' + fg + '"/>' +
        /* Cathédrale Notre-Dame de Strasbourg (tour unique asymétrique + flèche 142m) */
        '<path d="M890 610 V395 H965 V315 L992 175 L1019 315 V395 H1115 V610 Z" fill="' + fg + '"/>' +
        '<path d="M1190 610 V495 L1255 440 L1320 495 V610 Z M1335 610 V510 H1480 V610 Z" fill="' + fg + '"/>' +
        '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>' +
        windows +
        '<rect x="155" y="520" width="14" height="18"/><rect x="285" y="510" width="16" height="20"/><rect x="935" y="445" width="12" height="32" rx="6"/><rect x="1035" y="445" width="12" height="32" rx="6"/>' +
        "</g>"
      );
    }
    if (cityId === "luxembourg") {
      return (
        '<path d="M0 560 Q360 515 760 548 T1600 520 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.55"/>' +
        /* Tours contemporaines Kirchberg (gauche) */
        '<path d="M120 610 V420 H195 V610 Z M215 610 V365 L275 345 V610 Z M295 610 V405 H365 V610 Z" fill="' + fg + '"/>' +
        /* Pont Adolphe (grande arche centrale) */
        '<path d="M460 515 H1160 V540 H1075 V610 H1030 V540 H945 Q810 475 675 540 H590 V610 H545 V540 H460 Z" fill="' + fg + '"/>' +
        '<path d="M675 610 V548 Q810 482 945 548 V610 H920 V560 Q810 510 700 560 V610 Z" fill="' + fg + '"/>' +
        /* Beffroi / Vieille ville (droite) */
        '<path d="M1240 610 V460 L1272 390 L1304 460 V610 Z M1320 610 V485 H1470 V610 Z" fill="' + fg + '"/>' +
        '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>' +
        windows +
        '<rect x="140" y="445" width="36" height="4"/><rect x="140" y="465" width="36" height="4"/><rect x="140" y="485" width="36" height="4"/>' +
        '<rect x="230" y="388" width="30" height="4"/><rect x="230" y="408" width="30" height="4"/><rect x="230" y="428" width="30" height="4"/>' +
        '<rect x="1345" y="510" width="12" height="18"/><rect x="1375" y="510" width="12" height="18"/><rect x="1405" y="510" width="12" height="18"/>' +
        "</g>"
      );
    }
    if (cityId === "paris") {
      return (
        '<path d="M0 578 Q500 548 1000 568 T1600 552 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.45"/>' +
        /* Dôme des Invalides (gauche) */
        '<path d="M220 610 V500 H390 V610 Z M255 500 Q305 420 355 500 Z M301 408 H309 V435 H301 Z" fill="' + fg + '"/>' +
        /* Tour Eiffel (centre-droite) */
        '<path d="M1070 610 L1118 465 L1140 315 L1153 195 H1161 L1174 315 L1196 465 L1244 610 H1198 Q1157 540 1116 610 Z" fill="' + fg + '"/>' +
        '<rect x="1102" y="485" width="110" height="10" fill="' + fg + '"/><rect x="1124" y="395" width="66" height="8" fill="' + fg + '"/>' +
        /* Immeubles haussmanniens */
        '<path d="M470 610 V515 H780 V610 Z M1310 610 V510 H1510 V610 Z" fill="' + fg + '"/>' +
        '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>' +
        windows +
        '<rect x="500" y="535" width="10" height="16"/><rect x="535" y="535" width="10" height="16"/><rect x="570" y="535" width="10" height="16"/><rect x="640" y="535" width="10" height="16"/>' +
        '<circle cx="1157" cy="215" r="4"/><circle cx="1157" cy="399" r="3"/>' +
        "</g>"
      );
    }
    /* Horizon universel (fallback architectural neutre) */
    return (
      '<path d="M0 570 Q420 520 840 555 T1600 530 L1600 720 L0 720 Z" fill="' + mid + '" opacity="0.5"/>' +
      '<path d="M90 610 V495 H210 V610 Z M240 610 V445 H340 V610 Z M520 610 V470 H680 V610 Z M920 610 V420 H1040 V610 Z M1075 610 V480 H1220 V610 Z M1310 610 V455 H1450 V610 Z" fill="' + fg + '"/>' +
      '<path d="M0 610 H1600 V720 H0 Z" fill="' + fg + '"/>'
    );
  }

  function renderSvg(state) {
    var isLightTheme = doc.dataset.theme === "light";
    var paletteMap = isLightTheme ? LIGHT_MODE_PHASES : PHASES;
    var pal = paletteMap[state.phase] || paletteMap.night;
    var ev = EVENTS[state.event] || EVENTS.standard;
    var accent = ev.accent || pal.accent;
    var reduced = isReduced();
    var darkSky = pal.dark;

    doc.style.setProperty("--lw-accent", accent);
    root.dataset.lwPhase = state.phase;
    root.dataset.lwCity = state.city;
    root.dataset.lwSeason = state.season;
    root.dataset.lwWeather = state.weather;
    root.dataset.lwEvent = state.event;

    var W = 1600;
    var H = 720;
    var fg = darkSky ? "rgba(6, 10, 20, 0.92)" : "rgba(15, 23, 42, 0.16)";
    var mid = darkSky ? "rgba(22, 36, 64, 0.72)" : "rgba(37, 99, 235, 0.12)";

    /* Position solaire ou lunaire */
    var ax = state.phase === "dawn" ? 360 : state.phase === "day" ? 1160 : state.phase === "dusk" ? 1180 : 1170;
    var ay = state.phase === "day" ? 165 : state.phase === "night" ? 172 : 285;
    if (state.sun && state.autoTime && state.phase !== "night") {
      ax = Math.round(W * (0.5 + Math.max(-0.32, Math.min(0.32, state.sun.hourAngle / 180))));
      ay = Math.round(H * (0.64 - Math.max(0, Math.min(1, (state.sun.elevation + 6) / 58)) * 0.44));
    }

    var stars = "";
    if (state.phase === "night" || state.phase === "dusk") {
      for (var s = 0; s < 42; s++) {
        var sx = (s * 173 + 47) % W;
        var sy = (s * 89 + 23) % 360;
        var sr = (s % 3 === 0) ? 1.7 : 1.1;
        stars += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#e2e8f0" opacity="' + (state.phase === "night" ? 0.55 : 0.22) + '"/>';
      }
    }

    var astro = state.phase === "night"
      ? '<circle cx="' + ax + '" cy="' + ay + '" r="64" fill="' + accent + '" opacity="0.14"/><circle cx="' + ax + '" cy="' + ay + '" r="30" fill="#e2e8f0" opacity="0.92" mask="url(#lwMoonMask)"/>'
      : '<circle cx="' + ax + '" cy="' + ay + '" r="88" fill="' + accent + '" opacity="0.22"/><circle cx="' + ax + '" cy="' + ay + '" r="30" fill="' + (state.phase === "day" ? "#fff7ed" : "#fdba74") + '" opacity="0.92"/>';

    var wxFx = "";
    var wxSpec = WEATHERS[state.weather] || WEATHERS.clear;
    if (wxSpec.fx === "cloud" || wxSpec.fx === "fog") {
      wxFx += '<ellipse cx="420" cy="210" rx="280" ry="62" fill="' + (darkSky ? "#94a3b8" : "#ffffff") + '" opacity="' + (wxSpec.fx === "fog" ? "0.22" : "0.14") + '"/>' +
              '<ellipse cx="1140" cy="250" rx="340" ry="70" fill="' + (darkSky ? "#94a3b8" : "#ffffff") + '" opacity="' + (wxSpec.fx === "fog" ? "0.24" : "0.14") + '"/>';
    }
    if (!reduced && wxSpec.fx === "rain") {
      for (var r = 0; r < 64; r++) {
        var rx = (r * 97) % W;
        var ry = (r * 61) % 600;
        wxFx += '<line x1="' + rx + '" y1="' + ry + '" x2="' + (rx - 8) + '" y2="' + (ry + 28) + '" stroke="' + (darkSky ? "rgba(186,230,253,.38)" : "rgba(37,99,235,.28)") + '" stroke-width="1.2" class="lw-rain" style="animation-delay:-' + ((r % 12) / 10) + 's"/>';
      }
    }
    if (!reduced && wxSpec.fx === "snow") {
      for (var f = 0; f < 56; f++) {
        var fx = (f * 131) % W;
        var fy = (f * 73) % 580;
        wxFx += '<circle cx="' + fx + '" cy="' + fy + '" r="' + (1.4 + (f % 3) * 0.7) + '" fill="#f8fafc" opacity="0.72" class="lw-snow" style="animation-delay:-' + (f % 10) + 's"/>';
      }
    }

    var gridLine = darkSky ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.05)";
    var svg =
      '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      "<defs>" +
      '<linearGradient id="lwSky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + pal.top + '"/>' +
      '<stop offset="56%" stop-color="' + pal.mid + '"/>' +
      '<stop offset="100%" stop-color="' + pal.low + '"/>' +
      "</linearGradient>" +
      '<radialGradient id="lwGlow" cx="68%" cy="22%" r="58%">' +
      '<stop offset="0%" stop-color="' + accent + '" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="' + accent + '" stop-opacity="0"/>' +
      "</radialGradient>" +
      '<pattern id="lwGrid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M 64 0 L 0 0 0 64" fill="none" stroke="' + gridLine + '" stroke-width="1"/></pattern>' +
      '<mask id="lwMoonMask"><rect width="' + W + '" height="' + H + '" fill="white"/><circle cx="' + (ax + 13) + '" cy="' + (ay - 7) + '" r="27" fill="black"/></mask>' +
      "</defs>" +
      '<rect width="' + W + '" height="' + H + '" fill="url(#lwSky)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#lwGlow)"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#lwGrid)"/>' +
      stars +
      astro +
      wxFx +
      monumentPath(state.city, fg, mid, state.phase === "night" || state.phase === "dusk") +
      '<line x1="0" y1="610" x2="' + W + '" y2="610" stroke="' + accent + '" stroke-opacity="0.35" stroke-width="1.5"/>' +
      "</svg>";

    if (sceneEl) sceneEl.innerHTML = svg;
  }

  var now = new Date();
  var initCity = store("lw-city") || "metz";
  if (!CITIES[initCity]) initCity = "metz";
  var solar = detectPhase(now, CITIES[initCity]);

  var state = {
    city: initCity,
    phase: store("lw-phase") || solar.phase,
    autoTime: !store("lw-phase"),
    season: store("lw-season") || detectSeason(now),
    weather: store("lw-weather") || (detectSeason(now) === "winter" ? "clear" : "clear"),
    event: store("lw-event") || "standard",
    tempC: null,
    sun: solar.sun
  };

  function syncControls() {
    if (!panel) return;
    ["city", "phase", "weather", "season", "event"].forEach(function (field) {
      var sel = panel.querySelector('[data-lw-select="' + field + '"]');
      if (sel) sel.value = state[field];
    });
  }

  function paint() {
    var cityObj = CITIES[state.city] || CITIES.horizon;
    var timeStr = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    renderSvg(state);
    if (badgeText) {
      var parts = [cityObj.name, timeStr, PHASES[state.phase].label, SEASONS[state.season].label];
      if (typeof state.tempC === "number") parts.push(Math.round(state.tempC) + " °C");
      else if (state.weather !== "clear") parts.push(WEATHERS[state.weather].label);
      if (state.event !== "standard") parts.push(EVENTS[state.event].label);
      badgeText.textContent = parts.join(" · ");
    }
    var lm = root.querySelector("[data-lw-landmark]");
    if (lm) lm.textContent = cityObj.landmark;
    syncControls();
  }

  if (toggleBtn && panel) {
    toggleBtn.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
    });
  }

  if (panel) {
    panel.addEventListener("change", function (e) {
      var field = e.target && e.target.getAttribute("data-lw-select");
      if (!field) return;
      state[field] = e.target.value;
      if (field === "phase") state.autoTime = false;
      store("lw-" + field, e.target.value);
      paint();
    });
  }

  if (consentBtn) {
    consentBtn.addEventListener("click", function () {
      if (!("geolocation" in navigator)) {
        if (statusEl) statusEl.textContent = "Géolocalisation indisponible sur ce navigateur — choisissez votre ville ci-dessus.";
        return;
      }
      if (statusEl) statusEl.textContent = "Demande de consentement au navigateur…";
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var id = nearestCity(pos.coords.latitude, pos.coords.longitude);
          state.city = id;
          state.autoTime = true;
          var s = detectPhase(new Date(), CITIES[id]);
          state.phase = s.phase;
          state.sun = s.sun;
          store("lw-city", id);
          store("lw-phase", null);
          if (statusEl) statusEl.textContent = "Adapté à " + CITIES[id].name + " (aucune position GPS conservée).";
          paint();
        },
        function () {
          if (statusEl) statusEl.textContent = "Localisation refusée — ambiance conservée sans données personnelles.";
        },
        { timeout: 6000, maximumAge: 600000 }
      );
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      ["city", "phase", "weather", "season", "event"].forEach(function (k) { store("lw-" + k, null); });
      var d = new Date();
      var s = detectPhase(d, CITIES.metz);
      state.city = "metz";
      state.phase = s.phase;
      state.autoTime = true;
      state.sun = s.sun;
      state.season = detectSeason(d);
      state.weather = "clear";
      state.event = "standard";
      state.tempC = null;
      if (statusEl) statusEl.textContent = "Ambiance automatique rétablie.";
      paint();
    });
  }

  /* Écoute les changements de thème clair/sombre pour rafraîchir le ciel Living World */
  document.addEventListener("site:theme-change", paint);

  /* En production Netlify uniquement (hors localhost/127.0.0.1), enrichir avec /api/contexte + /api/meteo */
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  paint();
  if (!isLocal && !store("lw-city")) {
    fetch("/api/contexte", { headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (ctx) {
        if (!ctx || typeof ctx.lat !== "number" || typeof ctx.lon !== "number") return;
        state.city = nearestCity(ctx.lat, ctx.lon);
        var s = detectPhase(new Date(), CITIES[state.city]);
        if (state.autoTime) { state.phase = s.phase; state.sun = s.sun; }
        paint();
        return fetch("/api/meteo?lat=" + ctx.lat.toFixed(1) + "&lon=" + ctx.lon.toFixed(1));
      })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (wx) {
        if (!wx) return;
        if (typeof wx.temperature === "number") state.tempC = wx.temperature;
        if (wx.symbol) state.weather = mapMetSymbol(wx.symbol);
        paint();
      })
      .catch(function () { /* fallback silencieux garanti */ });
  }
})();
