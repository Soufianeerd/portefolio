/* Réparation : dossier numéroté, passage vers l'atelier. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PROD = location.hostname === "soufianeerd.netlify.app", CLE = "dossier-reparation";
  let dossier = ""; try { dossier = sessionStorage.getItem(CLE) || ""; } catch (e) {}

  /* Parcours : appareil, panne propre à cet appareil, coordonnées. Le bouton Retour et celui du navigateur reculent d'une étape. */
  const f = $("[data-panne]"), F = $$("fieldset", f), et = $(".et", f), rt = $("[data-avant]", f), dos = $("[data-dossier]"), R = { app: -1, appareil: "", panne: "" }; let n = 0, busy = false;
  const max = () => (R.panne ? 2 : R.app >= 0 ? 1 : 0), autre = () => R.panne === "Autre problème";
  const peint = (i, foc) => { n = i; F.forEach((s, k) => (s.hidden = k !== i)); rt.hidden = i === 0; f.style.setProperty("--a", (i + 1) / 3); $("[data-etape]", f).textContent = `Étape ${i + 1} sur 3`; et.textContent = "";
    $$("[data-app]", f).forEach((b, k) => b.setAttribute("aria-pressed", k === R.app)); $$("[data-pour]", f).forEach((d, k) => { d.hidden = k !== R.app; $$("button", d).forEach((b) => b.setAttribute("aria-pressed", k === R.app && b.value === R.panne)); });
    $$("[data-chx]", f).forEach((p, k) => (p.textContent = k ? R.appareil + ", " + R.panne.charAt(0).toLowerCase() + R.panne.slice(1) : R.appareil));
    $("[data-lmod]", f).textContent = autre() ? "Décrivez le problème" : "Modèle ou précision (facultatif)";
    if (foc) { $("legend", F[i]).focus({ preventScroll: true }); const y = f.getBoundingClientRect().top; if (y < 80 || y > innerHeight * .6) scrollBy({ top: y - 110, behavior: calm ? "auto" : "smooth" }); } };
  const etat = (i, neuf) => { try { history[neuf ? "pushState" : "replaceState"]({ panne: i }, ""); return true; } catch (e) { return false; } };
  etat(0, false); peint(0, false);
  const avance = (i) => { etat(i, true); peint(i, true); };
  addEventListener("popstate", (e) => { if (f.hidden) return; const p = e.state && e.state.panne; if (typeof p === "number") peint(Math.min(p, max()), true); });
  rt.addEventListener("click", () => { let k = null; try { k = history.state && history.state.panne; } catch (e) {} if (k === n && n > 0) history.back(); else peint(n - 1, true); });
  f.addEventListener("click", (e) => { const b = e.target.closest("[data-app],[data-pour] button"); if (!b) return;
    if (b.dataset.app) { const k = +b.dataset.app; if (k !== R.app) R.panne = ""; R.app = k; R.appareil = b.value; avance(1); } else { R.panne = b.value; avance(2); } });
  const err = (id, el, m) => { $("#" + id).textContent = m; el.setAttribute("aria-invalid", !!m); return m ? el : null; };
  f.addEventListener("submit", async (e) => { e.preventDefault(); if (busy || n !== 2) return; const x = f.elements;
    const k = [err("er-nom", x.nom, x.nom.value.trim().length > 1 ? "" : "Indiquez votre nom."), err("er-tel", x.tel, x.tel.value.replace(/\D/g, "").length >= 9 ? "" : "Indiquez un numéro complet."), err("er-mod", x.detail, autre() && x.detail.value.trim().length < 4 ? "Décrivez le problème en quelques mots." : ""), err("er-acc", x.accord, x.accord.checked ? "" : "Votre accord est nécessaire pour transmettre la demande.")].filter(Boolean)[0]; if (k) return k.focus();
    if (x.website_hp.value) return; busy = true; const j = new Date(), N = "SR-" + String(j.getFullYear()).slice(2) + String(j.getMonth() + 1).padStart(2, "0") + String(j.getDate()).padStart(2, "0") + "-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), (o) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[o % 32]).join("");
    try { if (PROD) { const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ "form-name": "reparation", dossier: N, appareil: R.appareil, panne: R.panne, detail: x.detail.value, nom: x.nom.value, telephone: x.tel.value, accord: "oui" }) }); if (!r.ok) throw 0; }
      dossier = N; try { sessionStorage.setItem(CLE, N); } catch (z) {} $("[data-num]", dos).textContent = N; if (!PROD) $("p", dos).textContent = "Votre dossier (essai, rien n’est envoyé)"; f.hidden = true; dos.hidden = false; dos.focus({ preventScroll: true }); dos.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); } catch (z) { et.textContent = "Le dossier n’a pas pu être créé. Vos réponses sont conservées : réessayez dans un instant."; } busy = false; });
  $("[data-autre]").addEventListener("click", () => { R.app = -1; R.appareil = R.panne = ""; f.elements.detail.value = ""; dos.hidden = true; f.hidden = false; etat(0, false); peint(0, true); });

  /* Passage : le violet devient bordeaux, puis le site de l'atelier s'ouvre. Le lien porte l'origine et le numéro de dossier. */
  const pas = $(".pas"); $$("[data-atelier]").forEach((a) => a.addEventListener("click", (e) => { const u = new URL(a.href); u.searchParams.set("utm_content", dossier || a.dataset.atelier.toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "-")); a.href = u; if (calm || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); pas.hidden = false; void pas.offsetWidth; pas.classList.add("on"); setTimeout(() => { if (self !== top) { window.open(u, "_blank", "noopener"); pas.classList.remove("on"); pas.hidden = true; } else location.href = u; }, 1050); }));
  addEventListener("pageshow", () => { pas.classList.remove("on"); pas.hidden = true; });
})();
