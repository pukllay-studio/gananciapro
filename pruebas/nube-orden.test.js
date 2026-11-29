"use strict";
/* Comprueba que las consultas paginadas con .range() tienen un orden total (desempate por id).
   Sin desempate, filas con el mismo valor (mismo nombre de producto, mismo creado_en en una venta)
   pueden repetirse u omitirse entre páginas. Ejecutar: node --test pruebas/ */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function cargarNube() {
    const llamadas = [];
    const consulta = (tabla) => {
        const q = { tabla, orden: [], rango: null };
        llamadas.push(q);
        const cadena = {
            select() { return cadena; },
            eq() { return cadena; },
            order(col, opc) { q.orden.push([col, !(opc && opc.ascending === false)]); return cadena; },
            range(a, b) { q.rango = [a, b]; return cadena; },
            then(res) { return Promise.resolve({ data: [], error: null }).then(res); }
        };
        return cadena;
    };
    const cliente = { from: consulta, auth: {}, storage: {}, rpc: async () => ({ data: null, error: null }) };
    const ventana = {
        GANANCIAPRO_CONFIG: { SUPABASE_URL: "https://x.test", SUPABASE_CLAVE_PUBLICA: "k" },
        supabase: { createClient: () => cliente },
        location: { protocol: "http:" }
    };
    const contexto = vm.createContext({ window: ventana, console, crypto: {}, Map, Date, Object, Promise });
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "nube.js"), "utf8"), contexto);
    return { Nube: ventana.Nube, llamadas };
}

test("listarProductos desempata por id", async () => {
    const { Nube, llamadas } = cargarNube();
    await Nube.listarProductos();
    const q = llamadas.find((l) => l.tabla === "almacen_productos");
    assert.ok(q.orden.some(([c]) => c === "id"), "falta .order('id') como desempate");
});

test("listarMovimientos desempata por id", async () => {
    const { Nube, llamadas } = cargarNube();
    await Nube.listarMovimientos({ desde: 0, limite: 50 });
    const q = llamadas.find((l) => l.tabla === "almacen_movimientos");
    assert.ok(q.orden.some(([c]) => c === "id"), "falta .order('id') como desempate");
    assert.strictEqual(q.orden[0][0], "creado_en");
});
