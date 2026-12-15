"use strict";
const assert = require("assert");
const fs = require("fs");
const vm = require("vm");
const codigo = fs.readFileSync(require("path").join(__dirname, "..", "js", "voz.js"), "utf8");

/* DOM mínimo: solo lo que voz.js usa al cargar */
const nodo = () => ({ setAttribute() {}, append() {}, addEventListener() {}, insertBefore() {} });
const form = { ...nodo(), parentNode: nodo() };
const ventana = { SpeechRecognition: function () {} };
vm.runInNewContext(codigo, { window: ventana, document: { getElementById: () => form, createElement: nodo } });
const interpretar = ventana.GP_INTERPRETAR_VOZ;

const casos = [
    // [dictado, tipo, importe, descripcion, moneda]
    ["vendí 3 gaseosas a 2 soles", "ingreso", 6, "3 gaseosas", "PEN"],
    ["gasté 20 soles en pasajes", "gasto", 20, "Pasajes", "PEN"],
    ["vendí una cocina a 1,500 soles", "ingreso", 1500, "1 cocina", "PEN"],
    ["gasté 12,500.50 soles en mercadería", "gasto", 12500.5, "Mercadería", "PEN"],
    ["vendí 3 gaseosas a 2 soles con 50", "ingreso", 7.5, "3 gaseosas", "PEN"],
    ["vendí 3 gaseosas por 6 soles", "ingreso", 6, "3 gaseosas", "PEN"],
    ["vendí 3 gaseosas por 2 soles cada una", "ingreso", 6, "3 gaseosas", "PEN"],
    ["compré 3 cajas a 20 soles", "gasto", 60, "3 cajas", "PEN"],
    ["compré 2 sacos de 50 kilos a 80 soles", "gasto", 80, null, "PEN"],
    ["gasté 20 soles en llevar a 3 niños", "gasto", 20, null, "PEN"],
    ["vendí 2 polos a 10 dólares", "ingreso", 20, "2 polos", "USD"],
    ["vendí lentes de sol a 30", "ingreso", 30, null, null]
];

const fallos = [];
for (const [dicho, tipo, importe, descripcion, moneda] of casos) {
    const r = interpretar(dicho);
    try {
        assert.ok(r, "sin resultado");
        assert.strictEqual(r.tipo, tipo);
        assert.strictEqual(r.importe, importe);
        if (descripcion) assert.strictEqual(r.descripcion, descripcion);
        assert.strictEqual(r.moneda, moneda);
    } catch (e) {
        fallos.push(`${dicho} -> ${JSON.stringify(r)}`);
    }
}
assert.strictEqual(fallos.length, 0, "\n" + fallos.join("\n"));
console.log(`voz: ${casos.length} dictados correctos`);
