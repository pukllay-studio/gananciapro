"use strict";

/* Cierre de sesión por inactividad: si nadie usó la app en este navegador durante 7 días,
   la sesión se cierra al volver a abrirla. Solo guarda una fecha (sin datos personales). */
(function () {
    if (window.GP_DISCO || !window.Nube) return; // el programa de PC no usa sesiones en la nube

    const CLAVE = "gananciapro_ultima_actividad";
    const LIMITE_MS = 7 * 24 * 60 * 60 * 1000;
    let ultimaEscritura = 0;

    function leer() {
        try { return Number(localStorage.getItem(CLAVE)) || 0; } catch (e) { return 0; }
    }

    function marcar() {
        const ahora = Date.now();
        if (ahora - ultimaEscritura < 60000) return;
        ultimaEscritura = ahora;
        try { localStorage.setItem(CLAVE, String(ahora)); } catch (e) { /* sin almacenamiento */ }
    }

    async function revisar() {
        // Recién vuelve de iniciar sesión (Google o enlace del correo): es actividad nueva
        if (/access_token=|[?&]code=/.test(location.hash + location.search)) { marcar(); return; }
        let sesion = null;
        try { sesion = await window.Nube.obtenerSesion(); } catch (e) { return; }
        if (!sesion) return;
        const ultima = leer();
        if (ultima && Date.now() - ultima > LIMITE_MS) {
            try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
            try { await window.Nube.cerrarSesion(); } catch (e) { /* nada */ }
            location.reload();
            return;
        }
        marcar();
    }

    for (const evento of ["pointerdown", "keydown", "visibilitychange"]) {
        document.addEventListener(evento, () => { if (document.visibilityState !== "hidden") marcar(); }, { passive: true });
    }
    revisar();
})();
