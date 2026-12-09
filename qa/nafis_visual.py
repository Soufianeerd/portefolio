"""QA visuelle du site NAFIS : sert le dépôt en local, ouvre chaque page dans Chromium
aux largeurs mobile / tablette / bureau, capture une image et relève les erreurs console,
les débordements horizontaux et les contrôles d'accessibilité de base.

Usage : python3 qa/nafis_visual.py [dossier_sortie]
Les appels réseau externes (Business OS, /api/*) échouent en local : le site doit
alors basculer sur ses données de secours, ce que le script vérifie aussi.
"""
import functools
import http.server
import json
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/nafis-qa")
OUT.mkdir(parents=True, exist_ok=True)
PAGES = ["index.html", "prestations.html", "realisations.html", "agence.html", "devis.html", "contact.html"]
WIDTHS = {"mobile": (375, 812), "tablette": (768, 1024), "bureau": (1440, 900)}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for label, (w, h) in WIDTHS.items():
            ctx = browser.new_context(viewport={"width": w, "height": h}, locale="fr-FR", timezone_id="Europe/Paris")
            # Business OS et API Netlify indisponibles en local : réponse immédiate en erreur.
            ctx.route("**/api/**", lambda r: r.fulfill(status=503, body="{}", content_type="application/json"))
            for name in PAGES:
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "503" not in m.text else None)
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{port}/{name}", wait_until="networkidle")
                page.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)}")
                page.wait_for_timeout(800)
                checks = page.evaluate(
                    """() => ({
                      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                      h1: document.querySelectorAll('h1').length,
                      imgsNoAlt: [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length,
                      unlabeled: [...document.querySelectorAll('input:not([type=hidden]):not(.hp),select,textarea')]
                        .filter(i => !(i.id && document.querySelector('label[for="'+i.id+'"]')) && !i.closest('label') && !i.getAttribute('aria-label')).length,
                      offers: document.querySelectorAll('.service').length,
                      simChoices: document.querySelectorAll('#sim-services .choice').length,
                      simTotal: (document.querySelector('#sim-total')||{}).textContent || null,
                      world: (document.querySelector('.world-context')||{}).textContent || null,
                    })"""
                )
                page.screenshot(path=str(OUT / f"{name[:-5]}-{label}.png"), full_page=True)
                report.append({"page": name, "largeur": label, "erreurs": errors, **checks})
                page.close()
            ctx.close()
        browser.close()
    srv.shutdown()
    (OUT / "rapport.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    bad = [r for r in report if r["erreurs"] or r["overflow"] or r["h1"] != 1 or r["imgsNoAlt"] or r["unlabeled"]]
    for r in report:
        flag = "KO" if r in bad else "ok"
        print(f"{flag:2} {r['largeur']:8} {r['page']:18} offres={r['offers']} sim={r['simChoices']} total={r['simTotal']!r} erreurs={r['erreurs'][:2]} overflow={r['overflow']} h1={r['h1']}")
    if report and report[0]["world"]:
        print("Living World:", report[0]["world"])
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
