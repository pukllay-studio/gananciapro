"use strict";
const assert = require("assert");
const fs = require("fs");
const vm = require("vm");
const codigo = fs.readFileSync(require("path").join(__dirname, "..", "js", "antiframe.js"), "utf8");

function correr(top, self, propio) {
    const estilo = {};
    const ventana = { top, self, location: { href: "https://gananciapro.app/" } };
    ventana.window = ventana;
    ventana.document = { documentElement: { style: estilo } };
    vm.runInNewContext(codigo, ventana);
    return { estilo, ventana };
}

// 1) Página normal (top === self): no se toca nada
const raiz = {}; raiz.top = raiz; raiz.self = raiz; raiz.location = { href: "https://gananciapro.app/" };
let r = correr(raiz, raiz);
assert.strictEqual(r.estilo.display, undefined, "página normal no debe ocultarse");

// 2) Dentro de iframe y se puede navegar: se oculta y navega la ventana principal
const padre = { location: { href: "https://malo.example/" } };
const hijo = { location: { href: "https://gananciapro.app/" } };
r = correr(padre, hijo);
assert.strictEqual(r.estilo.display, "none");
assert.strictEqual(padre.location.href, "https://gananciapro.app/");

// 3) Dentro de iframe con sandbox (navegar lanza error): queda oculta
const bloqueado = { get location() { throw new Error("sandbox"); } };
r = correr(bloqueado, hijo);
assert.strictEqual(r.estilo.display, "none");

// 4) Acceso a top lanza error: queda oculta
const ventanaError = { get top() { throw new Error("cross-origin"); }, self: {}, location: { href: "x" } };
ventanaError.window = ventanaError; ventanaError.document = { documentElement: { style: {} } };
vm.runInNewContext(codigo, ventanaError);
assert.strictEqual(ventanaError.document.documentElement.style.display, "none");

console.log("antiframe: 4 pruebas OK");
