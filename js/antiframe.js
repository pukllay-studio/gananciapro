"use strict";

/* Anti-clickjacking: GitHub Pages no permite la cabecera X-Frame-Options y la CSP en <meta>
   ignora frame-ancestors. Si la página se carga dentro de un iframe ajeno, se oculta y se
   intenta abrir sola en la ventana principal. Si el navegador lo impide (iframe con sandbox),
   la página queda oculta: falla cerrado. */
(function () {
    try {
        if (window.top === window.self) return;
    } catch (e) { /* acceso a top bloqueado: está en un iframe de otro origen */ }

    document.documentElement.style.display = "none";

    try {
        window.top.location.href = window.self.location.href;
    } catch (e) { /* sin permiso para navegar: se queda oculta */ }
})();
