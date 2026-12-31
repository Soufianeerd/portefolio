(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BASE = document.currentScript.dataset.base || "", calm = matchMedia("(prefers-reduced-motion: reduce)").matches, PROD = location.hostname === "soufianeerd.netlify.app";
  const eco = (navigator.connection || {}).saveData;
  const CRM = String(window.BUSINESS_OS_URL || "").replace(/\/+$/, ""), Q = new URLSearchParams(location.search);

  /* Mesure anonyme existante, uniquement sur le site en ligne. Aucune réponse du formulaire n'est transmise. */
  const suivi = (t, x) => PROD && CRM && fetch(CRM + "/api/public/track", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ site_key: "portfolio", event_type: t, path: location.pathname || "/", referrer: document.referrer || "", utm_source: Q.get("utm_source") || "", utm_medium: Q.get("utm_medium") || "", utm_campaign: Q.get("utm_campaign") || "", ...x }) }).catch(() => {});
  suivi("pageview"); document.addEventListener("click", (e) => { const a = e.target.closest("a.bt,[data-atelier],[data-suivi]"); if (a) suivi("cta_click", { cta_label: (a.dataset.atelier ? "atelier-" + a.dataset.atelier : a.dataset.suivi || a.textContent.trim()).slice(0, 60) }); });

  /* Navigation */
  const tp = $(".tp"), mb = $(".mb"), mn = $("#mn"), dd = $(".dd");
  const menu = (o) => { mn.hidden = !o; mb.setAttribute("aria-expanded", o); $("b", mb).textContent = o ? "Fermer" : "Menu"; };
  mb.addEventListener("click", () => menu(mn.hidden)); mn.addEventListener("click", (e) => e.target.closest("a") && menu(false));
  document.addEventListener("click", (e) => { if (!e.target.closest(".tp")) menu(false); if (!e.target.closest(".dd")) dd.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (!mn.hidden) { menu(false); mb.focus(); } if (dd.open) { dd.open = false; $("summary", dd).focus(); } });

  /* Titres : mots masqués, lisibles d'un bloc par les lecteurs d'écran */
  const voir = (e, f, o) => { const io = new IntersectionObserver((L) => L.forEach((x) => f(x.isIntersecting, x.target, io)), o); (Array.isArray(e) ? e : [e]).forEach((x) => io.observe(x)); };
  if (!calm) { const T = $$("[data-m]"); T.forEach((h) => { const t = h.textContent; h.innerHTML = `<span class="vh"></span><span aria-hidden="true">${t.split(" ").map((m, i) => `<span class="mo" style="--i:${i}"><span></span></span>`).join(" ")}</span>`; h.firstChild.textContent = t; $$(".mo>span", h).forEach((s, i) => (s.textContent = t.split(" ")[i])); }); if (T.length) voir(T, (on, h, io) => { if (on) { h.classList.add("vu"); io.unobserve(h); } }, { rootMargin: "0px 0px -8% 0px" }); }

  /* Défilement : barre, méthode, suite d'images */
  const fil = $("[data-fil]"); let relie = null, barre = null, leve = null, due = false;
  const run = () => { due = false; tp.classList.toggle("bas", scrollY > 8);
    if (fil && !calm) { const r = fil.getBoundingClientRect(); fil.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight * .9 - r.top) / (r.height + innerHeight * .35))).toFixed(3)); }
    [relie, barre, leve].forEach((g) => g && g()); };
  addEventListener("scroll", () => { if (!due) { due = true; requestAnimationFrame(run); } }, { passive: true }); addEventListener("resize", () => run());

  /* Accueil : un besoin choisi, une réponse. Sans JavaScript, les réponses se suivent et les liens y mènent. */
  const be = $("[data-besoins]"); if (be) { const T = $$("a", be), P = T.map((a) => $(a.getAttribute("href"))); let joue = false;
    be.setAttribute("role", "tablist"); T.forEach((a, i) => { a.setAttribute("role", "tab"); a.setAttribute("aria-controls", P[i].id); P[i].setAttribute("role", "tabpanel"); }); $(".rps").classList.add("vif");
    const film = () => { const e = $(".sui"); if (joue || calm || eco || !e) return; joue = true; const N = 44, c = $("canvas", e), x = c.getContext("2d"), I = []; c.width = 1296; c.height = 729;
      Promise.all(Array.from({ length: N }, (_, i) => { const m = I[i] = new Image(); m.src = e.dataset.suite + "d" + String(i).padStart(3, "0") + ".webp"; return m.decode(); })).then(() => { c.classList.add("on"); const t0 = performance.now(), pas = (t) => { const k = Math.min(1, (t - t0) / 2600); x.drawImage(I[Math.round(k * (N - 1))], 0, 0, 1296, 729); if (k < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }).catch(() => {}); };
    const ouvre = (n, geste) => { T.forEach((a, i) => { a.setAttribute("aria-selected", i === n); a.tabIndex = i === n ? 0 : -1; P[i].hidden = i !== n; }); if (P[n].id === "r-outil") film(); if (geste) suivi("cta_click", { cta_label: "besoin-" + P[n].id.slice(2) }); };
    const vers = (n) => P[n].scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    T.forEach((a, i) => { a.addEventListener("click", (e) => { e.preventDefault(); ouvre(i, true); vers(i); }); a.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + T.length) % T.length; ouvre(n, true); T[n].focus({ preventScroll: true }); } else if (e.key === " ") { e.preventDefault(); a.click(); } }); });
    const h = T.findIndex((a) => a.getAttribute("href") === location.hash); ouvre(Math.max(0, h)); if (h >= 0) vers(h); }

  /* Rien ne bouge seul si l'appareil demande moins d'animations */
  const arret = false, abonnes = [];

  /* Accueil : le showreel tourne dans la fenêtre. Sur téléphone, les colonnes d'écrans suffisent. */
  const fv = $(".fv"); if (fv && !calm && !eco) { const v = $("video", fv); let vu = false; const va = () => (vu && !arret ? v.play().catch(() => {}) : v.pause());
    const L = () => { if (matchMedia("(max-width:699px)").matches) return; v.src = fv.dataset.ordi; v.addEventListener("playing", () => v.classList.add("on"), { once: true }); voir(fv, (on) => { vu = on; va(); }); abonnes.push(va); };
    document.readyState === "complete" ? setTimeout(L, 200) : addEventListener("load", () => setTimeout(L, 200)); }

  const he = $(".he"); if (he && !calm) leve = () => { const k = Math.min(1, scrollY / (innerHeight * .7)); if (k < 1 || he.dataset.k !== "1") { he.dataset.k = k < 1 ? "" : "1"; he.style.setProperty("--h", k.toFixed(3)); } };

  /* Showreel : le film complet, avec le son, dans une fenêtre */
  const lec = $(".lec"); if (lec && lec.showModal) { const film = $("video", lec);
    $$("[data-film]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); if (!film.src) film.src = film.dataset.src; lec.showModal(); film.play().catch(() => {}); suivi("cta_click", { cta_label: "showreel" }); }));
    lec.addEventListener("close", () => film.pause()); lec.addEventListener("click", (e) => e.target === lec && lec.close()); }

  /* Deux univers, quatre métiers : une couleur recouvre l'autre, l'appareil ne bouge pas. Changer d'univers garde le même rang. */
  const un = $(".un");
  if (un) { const M = $$(".ma", un), B = $$('[role="tab"]', un), C = [0, 0]; let u = 0; $(".sw", un).hidden = false;
    const montre = (m, n) => { const A = $$("article", M[m]); A.forEach((x, i) => { x.classList.toggle("av", i === C[m] && i !== n); x.classList.toggle("on", i === n); }); $$(".mts button", M[m]).forEach((b, i) => b.setAttribute("aria-pressed", i === n)); C[m] = n; };
    const choisit = (n, foc) => { montre(n, C[u]); u = n; M.forEach((m, i) => (m.hidden = i !== n)); B.forEach((b, i) => { b.setAttribute("aria-selected", i === n); b.tabIndex = i === n ? 0 : -1; }); if (foc) B[n].focus({ preventScroll: true }); };
    M.forEach((m, k) => { m.classList.add("vif"); $(".mts", m).hidden = false; montre(k, 0); $$(".mts button", m).forEach((b, i) => b.addEventListener("click", () => { if (i !== C[k]) montre(k, i); suivi("cta_click", { cta_label: "metier-" + b.textContent }); })); });
    B.forEach((b, i) => { b.addEventListener("click", () => { choisit(i); suivi("cta_click", { cta_label: "univers-" + (i ? "logiciel" : "site") }); }); b.addEventListener("keydown", (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) choisit(1 - i, true); }); });
    choisit(Q.get("besoin") === "gerer" ? 1 : 0); }

  /* Réalisations : filtre par besoin, puis la suite à la demande */
  const fi2 = $(".fi2"); if (fi2) { fi2.hidden = false; const P2 = $$(".gr .pj"), F2 = $$("button", fi2), pl2 = $("[data-plus]"), nb = $("[data-nb]"); let quoi = "", tout = false;
    const range = () => { const max = tout ? 99 : matchMedia("(max-width:700px)").matches ? 6 : 9; let n = 0, t = 0; P2.forEach((p) => { const bon = !quoi || p.dataset.k === quoi; if (bon) t++; p.hidden = !bon || t > max; if (!p.hidden) n++; }); pl2.parentNode.hidden = n === t; $("span", pl2).textContent = `Voir les ${t - n} autres`; return n; };
    const choix = (k) => { quoi = k; tout = false; F2.forEach((x) => x.setAttribute("aria-pressed", x.dataset.f === k)); const f = () => (nb.textContent = range() + " projets affichés"); document.startViewTransition && !calm ? document.startViewTransition(f) : f(); };
    F2.forEach((b) => b.addEventListener("click", () => choix(b.dataset.f)));
    pl2.addEventListener("click", () => { const v = P2.filter((p) => !p.hidden).length; tout = true; nb.textContent = range() + " projets affichés"; const s = P2.filter((p) => !p.hidden)[v]; if (s) { s.tabIndex = -1; s.focus({ preventScroll: true }); } });
    range(); if (/^(site|logiciel)$/.test(Q.get("voir") || "")) choix(Q.get("voir")); }

  /* Barre d'action : visible après l'accueil, cachée devant le formulaire */
  const ab = $(".ab"), de0 = $("#demande"); if (ab) { let form = false; if (de0) voir(de0, (on) => { form = on; barre(); }, { rootMargin: "0px 0px -20% 0px" }); barre = () => { const v = (scrollY > innerHeight * .8 || !!be) && !form && mn.hidden; if (ab.hidden === v) ab.hidden = !v; }; }
  run();

  /* Images et prix : dévoilés à l'arrivée */
  if (!calm) { document.documentElement.classList.add("js"); voir($$(".ex .im,.so .im,.gr .im,.pcs"), (on, e, io) => { if (on) { e.classList.add("vue"); io.unobserve(e); } }, { rootMargin: "0px 0px -9% 0px" }); }

  /* Outils : éparpillés, puis reliés au fil du défilement */
  const cs = $(".cs"); if (cs && !calm) relie = () => { const r = cs.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const u = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .85))); cs.style.setProperty("--q", (1 - Math.pow(1 - u, 3)).toFixed(3)); cs.style.setProperty("--o", Math.max(0, (u - .7) / .3).toFixed(2)); };
  run();

  /* Rangée de projets */
  const ra = $(".rail"), B2 = $$("[data-rail]");
  if (ra) { const maj = () => { B2[0].disabled = ra.scrollLeft < 8; B2[1].disabled = ra.scrollLeft > ra.scrollWidth - ra.clientWidth - 8; }; B2.forEach((b) => b.addEventListener("click", () => ra.scrollBy({ left: +b.dataset.rail * (ra.firstElementChild.offsetWidth + 21), behavior: calm ? "auto" : "smooth" }))); ra.addEventListener("scroll", maj, { passive: true }); maj(); }

  /* Démonstration : aucun envoi */
  const fi = $(".fi");
  if (fi) { const B = $$("[data-pas]"), ds = $(".ds"), pl = $("[data-jouer]"), va = $("[data-valider]"); let t = 0;
    const largeur = () => ds.style.setProperty("--pas", ds.clientWidth / 6 + "px"); new ResizeObserver(largeur).observe(ds);
    const etat = (n) => { ds.style.setProperty("--n", n); B.forEach((b, i) => { b.parentNode.classList.toggle("fait", i < n); i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); }); $$("[data-des]", fi).forEach((d) => { const on = +d.dataset.des <= n; d.classList.toggle("vu", on); d.setAttribute("aria-hidden", !on); }); va.disabled = n !== 4; va.style.display = n > 4 ? "none" : ""; };
    const joue = () => { clearInterval(t); let n = 0; etat(0); t = setInterval(() => { etat(++n); if (n >= 5) clearInterval(t); }, 1500); };
    B.forEach((b, i) => b.addEventListener("click", () => { clearInterval(t); etat(i); })); pl.addEventListener("click", joue); va.addEventListener("click", () => { clearInterval(t); etat(5); B[5].focus({ preventScroll: true }); });
    if (calm) etat(5); else { etat(0); voir(fi, (on, e, io) => { if (on) { io.disconnect(); joue(); } }, { threshold: .4 }); } }

  /* Avant et après */
  const ap = $("[data-ap]"); if (ap) { const T = $$('[role="tab"]', ap), va2 = (n, foc) => { T.forEach((b, i) => { b.setAttribute("aria-selected", i === n); b.tabIndex = i === n ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = i !== n; }); if (foc) T[n].focus({ preventScroll: true }); };
    $(".sg", ap).hidden = false; ap.classList.add("vif"); va2(0); T.forEach((b, i) => { b.addEventListener("click", () => va2(i)); b.addEventListener("keydown", (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) va2(1 - i, true); }); }); }

  /* Tarifs */
  const O = $$(".pr .sg button"), tab = (b, f) => { O.forEach((o) => { const on = o === b; o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1; $("#" + o.getAttribute("aria-controls")).hidden = !on; }); if (f) b.focus(); };
  O.forEach((o, i) => { o.addEventListener("click", () => tab(o)); o.addEventListener("keydown", (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) tab(O[1 - i], true); }); });

  /* Formation : un sujet, un exemple */
  const FT = $$(".fos [role=tab]"), sujet = (n, foc) => { FT.forEach((b, i) => { b.setAttribute("aria-selected", i === n); b.tabIndex = i === n ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = i !== n; }); if (foc) FT[n].focus({ preventScroll: true }); FT[n].scrollIntoView({ block: "nearest", inline: "center", behavior: calm ? "auto" : "smooth" }); };
  FT.forEach((b, i) => { b.addEventListener("click", () => sujet(i)); b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) sujet((i + d + FT.length) % FT.length, true); }); });

  /* Demande : quatre questions, une à la fois. La troisième suit le besoin : formule pour un site, délai sinon. */
  const f = $("[data-demande]"); if (!f) return;
  const F = $$("fieldset", f), K = F.map((x) => x.dataset.e), of = $(".of", f), et = $(".et", f), bt = $('[type="submit"]', f), rt = $("[data-retour]", f), CLE = "demande-sr";
  const CONSEIL = "Conseillez-moi", FORMULES = [["Site vitrine", "369 €, une seule fois"], ["Site complet", "549 €, puis 89 € par mois"], [CONSEIL, "On choisit ensemble"]], DEBUT = [["Par l’audit offert", "Vous savez quoi corriger"], ["Par les corrections", "J’ai déjà un diagnostic"], [CONSEIL, "On choisit ensemble"]], DELAIS = [["Dès que possible"], ["Dans le mois"], ["Dans les trois mois"], ["Je réfléchis encore"]];
  /* Quatre ou cinq choix au plus par question. */
  const FAMILLES = {
    "Un site internet": { "Créer un site": "site-web", "Refaire un site": "site-web", "Améliorer mon référencement": "audit-securite-rgpd", "Entretenir mon site": "maintenance" },
    "Un logiciel ou une automatisation": { "Développer une application": "api-b2b", "Automatiser mon activité": "api-b2b", "Intégrer l’IA": "api-b2b", "Suivre mes chiffres": "api-b2b" },
    "Une formation ou un conseil": { "Me former à l’IA": "formation", "Me former à un autre sujet": "formation", "Être conseillé": "accompagnement", "Mettre mon site en règle": "mise-en-conformite" },
    "Un projet sur mesure": { "Une boutique en ligne": "site-web", "Des réservations ou des devis en ligne": "site-web", "Un outil métier ou un CRM": "api-b2b", "Un autre projet": "autre" },
    "Autre besoin": { "J’ai une idée à préciser": "autre", "J’ai une question": "autre", "Je ne sais pas par où commencer": "autre" } };
  const familleDe = (b) => Object.keys(FAMILLES).find((k) => b in FAMILLES[k]);
  let R = {}, n = 0, offre = "", interet = "", busy = false, entame = false;
  try { const s = JSON.parse(sessionStorage.getItem(CLE) || "{}"); R = s && typeof s === "object" ? s : {}; } catch (e) {}
  const garde = () => { try { sessionStorage.setItem(CLE, JSON.stringify(R)); } catch (e) {} };
  const troisieme = () => /^(Créer|Refaire) un site$/.test(R.besoin || "") && !/^Site /.test(offre) ? ["formule", "Quelle formule vous convient ?", FORMULES] : R.besoin === "Améliorer mon référencement" && offre !== "Audit" ? ["depart", "Par quoi commencer ?", DEBUT] : ["delai", "Pour quand ?", DELAIS];
  const cle = (x) => (x.dataset.e === "suite" ? troisieme()[0] : x.dataset.e);
  const remplit = () => { const c = FAMILLES[R.famille]; if (!c) return; const [k3, q3, L3] = troisieme(); ["formule", "depart", "delai"].forEach((k) => { if (k !== k3) delete R[k]; }); delete R.budget; delete R.objectif; $("legend", F[K.indexOf("suite")]).textContent = q3;
    [["besoin", "besoin", Object.keys(c).map((t) => [t])], ["suite", k3, L3]].forEach(([e, k, L]) => { $(".rp", F[K.indexOf(e)]).replaceChildren(...L.map(([t, d]) => { const b = document.createElement("button"); b.type = "button"; b.value = t; b.textContent = t; if (d) { const s = document.createElement("small"); s.textContent = d.replace(/ €/g, "\u00a0€"); b.append(s); } return b; })); if (R[k] && !L.some(([t]) => t === R[k])) delete R[k]; }); marque(); };
  const marque = () => F.forEach((x) => $$(".rp button", x).forEach((b) => b.setAttribute("aria-pressed", R[cle(x)] === b.value)));
  const va = (i, foc = true) => { f.classList.toggle("arr", i < n); n = i; F.forEach((x, k) => (x.hidden = k !== i)); $("[data-num]", f).textContent = `Question ${i + 1} sur ${F.length}`; f.style.setProperty("--a", (i + 1) / F.length); rt.hidden = i === 0; et.textContent = ""; if (foc) { $("legend", F[i]).focus({ preventScroll: true }); const y = f.getBoundingClientRect().top; if (y < 80) scrollBy({ top: y - 100, behavior: calm ? "auto" : "smooth" }); } };
  f.addEventListener("click", (e) => { const b = e.target.closest(".rp button"); if (!b) return; const k = cle(F[n]); if (!entame) { entame = true; suivi("form_start"); } if (R[k] !== b.value) { R[k] = b.value; remplit(); } marque(); garde(); suivi("form_step", { cta_label: k }); setTimeout(() => va(n + 1), calm ? 0 : 160); });
  rt.addEventListener("click", () => va(n - 1));
  const partir = (fam) => { if (!FAMILLES[fam]) return; R.famille = fam; if (!(R.besoin in FAMILLES[fam])) delete R.besoin; remplit(); marque(); va(1, false); };
  if (!FAMILLES[R.famille]) R = {}; remplit(); marque(); if (f.dataset.pick) partir(familleDe(f.dataset.pick));
  $$("[data-besoins] a").forEach((a) => a.addEventListener("click", () => n < 2 && partir($("b", a).textContent)));
  $$("[data-famille]").forEach((a) => a.addEventListener("click", () => partir(a.dataset.famille)));
  const choisir = (t, i) => { offre = t; interet = i; $("b", of).textContent = t; of.hidden = false; if (t === "Sur mesure") partir("Un projet sur mesure"); else if (["site-web", "maintenance", "mise-en-conformite", "audit-securite-rgpd"].includes(i)) partir(i === "mise-en-conformite" ? "Une formation ou un conseil" : "Un site internet"); else remplit(); }; $("[data-sans]", f).addEventListener("click", () => { offre = interet = ""; of.hidden = true; remplit(); $("legend", F[n]).focus(); });
  $$("[data-offre]").forEach((a) => a.addEventListener("click", () => choisir(a.dataset.offre, a.dataset.interet)));

  const V = { nom: ["e-nom", (v) => (v.trim().length > 1 ? "" : "Indiquez votre nom.")], email: ["e-mail", (v, e) => (v && e.checkValidity() ? "" : "Indiquez une adresse complète, comme nom@exemple.fr.")] };
  const duSite = () => ["audit-securite-rgpd", "maintenance", "mise-en-conformite"].includes(interet) || ["Refaire un site", "Entretenir mon site", "Mettre mon site en règle"].includes(R.besoin);
  V.site = ["e-site", (v) => (duSite() && !/^\S+\.\S{2,}$/.test(v.trim()) ? "Indiquez l’adresse de votre site, comme monsite.fr." : "")];
  const libelle = () => { const l = $('label[for="f-site"]', f); if (l) l.textContent = duSite() ? "Adresse de votre site" : "Votre site actuel (facultatif)"; }; document.addEventListener("click", () => setTimeout(libelle)); libelle();
  const test = (k) => { const e = f.elements[k], m = V[k][1](e.value, e); $("#" + V[k][0]).textContent = m; e.setAttribute("aria-invalid", !!m); return !m; };
  Object.keys(V).forEach((k) => { f.elements[k].addEventListener("blur", () => f.elements[k].value && test(k)); f.elements[k].addEventListener("input", () => f.elements[k].getAttribute("aria-invalid") === "true" && test(k)); });
  const secours = async (p) => { if (!PROD) throw 0; const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ "form-name": "contact", ...p }) }); if (!r.ok) throw 0; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); if (busy || K[n] !== "contact") return; et.textContent = "";
    const ko = Object.keys(V).filter((k) => !test(k)); if (ko.length) { ko.forEach((k) => { const c = f.elements[k]; c.classList.remove("non"); void c.offsetWidth; c.classList.add("non"); }); return f.elements[ko[0]].focus(); }
    const v = (k) => String(f.elements[k].value || "").trim(); let u = v("site"); if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
    const p = { source_site: "portfolio", full_name: v("nom"), email: v("email"), phone: v("tel"), company: "", website_url: u, service_interest: (offre !== "Sur mesure" && interet) || (FAMILLES[R.famille] || {})[R.besoin] || "autre", website_hp: v("website_hp"),
      message: [(offre || R.formule) && "Formule : " + (offre || R.formule), "Besoin : " + [R.famille, R.besoin].filter(Boolean).join(", "), R.delai && "Échéance : " + R.delai, R.depart && "Commencer : " + R.depart, f.elements.rdv.checked && "Souhaite un rendez-vous", v("message") && "\n" + v("message")].filter(Boolean).join("\n") };
    busy = true; bt.setAttribute("aria-busy", "true"); const lb = $("span", bt), t0 = lb.textContent; lb.textContent = "Envoi en cours…";
    try {
      let r = null; if (CRM) try { r = await fetch(CRM + "/api/public/leads", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(p) }); } catch (x) {}
      if (!r || r.status >= 500) await secours(p); else { const b = await r.json().catch(() => null); if (!r.ok || !b || b.ok === false || b.success === false || b.error) throw 0; }
      f.hidden = true; const k = $(".ok"); k.hidden = false; k.focus(); suivi("form_sent"); try { sessionStorage.removeItem(CLE); } catch (x) {}
    } catch (x) { et.textContent = PROD || CRM ? "L’envoi n’a pas abouti. Vos réponses sont conservées : réessayez dans un instant." : "Ceci est un aperçu : l’envoi sera actif une fois le site en ligne."; }
    busy = false; bt.removeAttribute("aria-busy"); lb.textContent = t0;
  });
})();

/* Vidéo YouTube chargée seulement au clic (aucun traceur avant). */
document.querySelectorAll("[data-yt]").forEach(function (b) {
  b.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(b.dataset.yt) + "?autoplay=1&rel=0";
    f.title = b.getAttribute("aria-label") || "Vidéo";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.width = 960; f.height = 540;
    b.replaceWith(f);
  });
});
