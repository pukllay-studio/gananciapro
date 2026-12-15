"use strict";
/* El cierre de caja no puede guardarse con las ventas de otro día, ni en cero por no haber terminado de leer */
const assert = require("assert");
const fs = require("fs");
const vm = require("vm");
const codigo = fs.readFileSync(require("path").join(__dirname, "..", "js", "caja.js"), "utf8");

function elemento(id) {
    const oyentes = {};
    return {
        id, value: "", textContent: "", dataset: {}, disabled: false, hidden: false,
        oyentes,
        addEventListener(tipo, fn) { (oyentes[tipo] = oyentes[tipo] || []).push(fn); },
        emitir(tipo, extra) { return Promise.all((oyentes[tipo] || []).map((fn) => fn({ target: this, preventDefault() {}, ...extra }))); },
        append() {}, appendChild() {}, replaceChildren() {}, setAttribute() {}, querySelector: () => ({}), reset() {}
    };
}

function montar() {
    const nodos = {};
    const $ = (id) => nodos[id] || (nodos[id] = elemento(id));
    const guardados = [];
    const pendientes = []; // lecturas de operaciones que la prueba resuelve a mano
    const Nube = {
        monedasPanel: async () => ["PEN"],
        listarOperaciones: () => new Promise((ok, mal) => pendientes.push({ ok, mal })),
        listarCierres: async () => [],
        listarProveedores: async () => [],
        guardarCierre: async (d) => { guardados.push(d); }
    };
    const window = { Nube };
    vm.runInNewContext(codigo, {
        window, Intl, confirm: () => true,
        document: { body: { dataset: {} }, getElementById: $, createElement: () => elemento("") }
    });
    $("cierreMoneda").value = "PEN";
    $("cierreInicial").value = "0";
    $("cierreContado").value = "100";
    return { $, guardados, pendientes };
}

const esperar = () => new Promise((ok) => setImmediate(ok));
const venta = (fecha, importe) => ({ fecha, moneda: "PEN", tipo: "ingreso", importe });
const OPS = [venta("2026-01-01", 100), venta("2026-01-02", 500)];

function cambiarFecha(m, fecha) {
    m.$("cierreFecha").value = fecha;
    m.$("formCierre").emitir("input", { target: m.$("cierreFecha") });
}

(async () => {
    // 1) Guardar antes de que termine la lectura: debe esperar, no grabar ventas en 0
    let m = montar();
    cambiarFecha(m, "2026-01-01");
    let envio = m.$("formCierre").emitir("submit", { submitter: {} });
    await esperar();
    m.pendientes.forEach((p) => p.ok(OPS));
    await envio;
    assert.strictEqual(m.guardados.length, 1);
    assert.strictEqual(m.guardados[0].ingresos, 100, "guardó sin esperar las ventas del día");

    // 2) La respuesta de una fecha anterior llega tarde: no debe pisar la de la fecha elegida
    m = montar();
    cambiarFecha(m, "2026-01-01");
    cambiarFecha(m, "2026-01-02");
    await esperar();
    m.pendientes[1].ok(OPS);
    await esperar();
    m.pendientes[0].ok(OPS);
    await esperar();
    await m.$("formCierre").emitir("submit", { submitter: {} });
    assert.strictEqual(m.guardados[0].fecha, "2026-01-02");
    assert.strictEqual(m.guardados[0].ingresos, 500, "guardó las ventas de otra fecha");

    // 3) Si no se pueden leer las ventas, no se guarda (antes guardaba en 0)
    m = montar();
    cambiarFecha(m, "2026-01-01");
    await esperar();
    m.pendientes[0].mal(new Error("sin red"));
    await esperar();
    envio = m.$("formCierre").emitir("submit", { submitter: {} });
    await esperar();
    m.pendientes.slice(1).forEach((p) => p.mal(new Error("sin red")));
    await envio;
    assert.strictEqual(m.guardados.length, 0, "guardó un cierre sin conocer las ventas");
    assert.strictEqual(m.$("mensajeCierre").dataset.tipo, "error");

    console.log("caja: 3 casos correctos");
})().catch((e) => { console.error(e.message); process.exit(1); });
