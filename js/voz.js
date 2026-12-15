"use strict";

/* Registrar por voz: dictas "vendí 3 gaseosas a 2 soles" o "gasté 20 soles en pasajes"
   y se llenan los campos del formulario. No guarda nada solo: la persona revisa y pulsa Guardar.
   Usa el dictado del navegador (Chrome/Edge/Safari). Si el navegador no lo tiene, el botón no aparece. */
(function () {
    const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
    const form = document.getElementById("formOperacion");
    /* En el programa de PC (Electron) el dictado del navegador no funciona: no se muestra */
    if (!Reconocedor || !form || window.GP_DISCO) return;

    const $ = (id) => document.getElementById(id);
    const caja = document.createElement("div");
    caja.className = "voz";
    const boton = document.createElement("button");
    boton.type = "button";
    boton.id = "btnVoz";
    boton.className = "btn-secundario";
    boton.textContent = "Dictar por voz";
    const estado = document.createElement("p");
    estado.id = "vozEstado";
    estado.className = "nota";
    estado.setAttribute("role", "status");
    estado.setAttribute("aria-live", "polite");
    estado.textContent = "Ej.: «vendí 3 gaseosas a 2 soles» o «gasté 20 soles en pasajes».";
    caja.append(boton, estado);
    form.parentNode.insertBefore(caja, form);

    const PALABRAS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
        once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100, ciento: 100, mil: 1000 };

    function aNumero(t) {
        if (t == null) return NaN;
        const limpio = String(t).replace(/\s/g, "").replace(",", ".");
        if (/^\d+(\.\d+)?$/.test(limpio)) return Number(limpio);
        return PALABRAS[String(t).toLowerCase()] ?? NaN;
    }

    /* Devuelve { tipo, descripcion, importe, moneda } o null si no entendió un monto */
    function interpretar(texto) {
        let t = " " + texto.toLowerCase().replace(/s\/\.?/g, " soles ").replace(/\s+/g, " ") + " ";
        // "1,500" son mil quinientos (en Perú la coma separa miles)
        t = t.replace(/\b\d{1,3}(?:,\d{3})+\b/g, (m) => m.replace(/,/g, ""));
        // "2 soles con 50" → 2.50 soles
        t = t.replace(/(\d+) (?:nuevos )?soles? con (\d{1,2})(?: c[eé]ntimos\b|(?= cada\b)|(?= $))/g,
            (m, a, b) => `${a}.${b.padStart(2, "0")} soles`);
        // "2 con 50" → 2.50
        t = t.replace(/(\d+) con (\d{1,2})\b/g, (m, a, b) => `${a}.${b.padStart(2, "0")}`);
        const esGasto = /\b(gast|pagu|pagué|compr|compré|invert)/.test(t);
        const tipo = esGasto ? "gasto" : "ingreso";
        const enSoles = new RegExp(`(?:\\d|\\b(?:${Object.keys(PALABRAS).join("|")})) (?:nuevos )?sol(?:es)?(?![a-záéíóúñü])`);
        const moneda = /d[oó]lar/.test(t) ? "USD" : /\beuro/.test(t) ? "EUR" : enSoles.test(t) ? "PEN" : null;
        const num = "(\\d+(?:[.,]\\d+)?|" + Object.keys(PALABRAS).join("|") + ")";

        let importe = NaN;
        let descripcion = "";
        // cantidad + cosa + a/por + precio  ("3 gaseosas a 2 soles")
        const unidad = t.match(new RegExp(`\\b${num} ([a-záéíóúñü ]+?) (a|por|de) ${num}\\b`));
        if (unidad) {
            const cant = aNumero(unidad[1]);
            const precio = aNumero(unidad[4]);
            const resto = t.slice(unidad.index + unidad[0].length);
            const cada = /^ (?:(?:nuevos )?(?:soles|sol|d[oó]lares|d[oó]lar|euros?) )?cada\b/.test(resto);
            // No es "cantidad + cosa" si ya hubo otra cifra antes o si lo contado es dinero ("20 soles en ... a 3")
            const esCantidad = !/\d/.test(t.slice(0, unidad.index))
                && !/^(?:nuevos )?(?:soles|sol|d[oó]lares|d[oó]lar|euros?|c[eé]ntimos)\b/.test(unidad[2]);
            // "de 50 kilos" es una medida, no un precio
            const esPrecio = unidad[3] !== "de" || cada || /^\s*$|^ (?:nuevos )?(?:soles|sol|d[oó]lares|d[oó]lar|euros?)\b/.test(resto);
            if (esCantidad && esPrecio && cant > 0 && precio > 0) {
                // "por 6 soles" ya es el total; "a 2" (o "cada uno") es precio por unidad
                importe = unidad[3] === "por" && !cada ? precio : cant * precio;
                descripcion = `${cant} ${unidad[2].trim()}`;
            }
        }
        if (!(importe > 0)) {
            const numeros = [...t.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => aNumero(m[0]));
            // Si alguna cifra va seguida de la moneda, esa es el monto ("20 soles en llevar a 3 niños")
            const conMoneda = [...t.matchAll(/(\d+(?:[.,]\d+)?) (?:nuevos )?(?:soles|sol|d[oó]lares|d[oó]lar|euros?)(?![a-záéíóúñü])/g)];
            importe = conMoneda.length ? aNumero(conMoneda[conMoneda.length - 1][1])
                : numeros.length ? numeros[numeros.length - 1] : NaN;
            const en = t.match(/\b(?:en|de|por|para) ([a-záéíóúñü ]{2,60}?)\s*$/);
            descripcion = en ? en[1] : t;
        }
        const fuera = /(^|\s)(vend[ií]|vendimos|cobr[ée]|gast[ée]|pagu[ée]|compr[ée]|me pagaron|ingres[oó]|hoy|ayer|soles?|sol|d[oó]lares?|euros?)(?=\s|$)/g;
        const conCantidad = /^\d/.test(descripcion);
        descripcion = (" " + descripcion + " ").replace(fuera, " ").replace(fuera, " ");
        if (!conCantidad) descripcion = descripcion.replace(/\d+(?:[.,]\d+)?/g, " ");
        descripcion = descripcion.replace(/\s+/g, " ").trim()
            .replace(/^(en|de|por|para|a)\s+/, "").replace(/\s+(en|de|por|para|a)$/, "").trim();
        if (!(importe > 0) || importe > 100000000) return null;
        if (!descripcion) descripcion = tipo === "ingreso" ? "Venta" : "Gasto";
        descripcion = descripcion.charAt(0).toUpperCase() + descripcion.slice(1);
        return { tipo, descripcion: descripcion.slice(0, 100), importe: Math.round(importe * 100) / 100, moneda };
    }
    window.GP_INTERPRETAR_VOZ = interpretar; // para pruebas

    function poner(id, valor) {
        const el = $(id);
        if (!el) return;
        el.value = valor;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
    }

    let rec = null;
    boton.addEventListener("click", () => {
        if (rec) { rec.stop(); return; }
        rec = new Reconocedor();
        const lang = document.documentElement.lang || "es";
        rec.lang = lang.startsWith("es") ? "es-PE" : lang;
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        boton.textContent = "Escuchando… (toca para parar)";
        boton.setAttribute("aria-pressed", "true");
        estado.textContent = "Habla ahora.";
        rec.onresult = (e) => {
            const dicho = e.results[0][0].transcript;
            const r = interpretar(dicho);
            if (!r) {
                estado.textContent = `Entendí «${dicho}», pero no un monto. Intenta de nuevo diciendo el precio.`;
                return;
            }
            poner("tipoOperacion", r.tipo);
            poner("descripcion", r.descripcion);
            poner("importe", String(r.importe));
            if (r.moneda) poner("monedaOperacion", r.moneda);
            estado.textContent = `Entendí «${dicho}». Revisa los datos y pulsa Guardar.`;
            $("importe").focus();
        };
        rec.onerror = (e) => {
            estado.textContent = e.error === "not-allowed" || e.error === "service-not-allowed"
                ? "No diste permiso al micrófono. Actívalo en el candado de la barra de direcciones."
                : "No se pudo escuchar. Revisa tu micrófono e inténtalo de nuevo.";
        };
        rec.onend = () => {
            rec = null;
            boton.textContent = "Dictar por voz";
            boton.setAttribute("aria-pressed", "false");
        };
        try { rec.start(); } catch (e) { rec.onend(); }
    });
})();
