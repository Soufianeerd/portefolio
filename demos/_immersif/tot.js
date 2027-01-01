/* Chargé en tête, bloquant et minuscule : active le mode immersif avant le premier affichage (évite un saut de mise en page). */
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("imm");
