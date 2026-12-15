"use strict";

/* Caja: cierre de caja diario y cuentas con proveedores.
   Todo el texto del usuario entra con textContent (nunca innerHTML). Los datos viven en Supabase con RLS. */
(function () {
    const $ = (id) => document.getElementById(id);
    const seccion = $("caja");
    const nav = $("navCaja");
    if (!seccion || !nav || !window.Nube) return;

    let cargado = false;
    let cierres = [];
    let proveedores = [];
    let delDia = { ingresos: 0, gastos: 0 };
    let diaListo = false;        // true solo si delDia corresponde a la fecha y moneda elegidas
    let turno = 0;
    let calculo = Promise.resolve();

    const dos = (n) => String(n).padStart(2, "0");
    function hoyLocal() {
        const d = new Date();
        return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
    }

    function moneda(valor, codigo) {
        try {
            return new Intl.NumberFormat(window.GP_IDIOMA ? window.GP_IDIOMA.locale() : "es-PE", { style: "currency", currency: codigo }).format(valor);
        } catch (e) {
            return Number(valor).toFixed(2) + " " + codigo;
        }
    }

    function numero(id) {
        const v = Number($(id).value);
        return Number.isFinite(v) ? Math.round(v * 100) / 100 : NaN;
    }

    function decir(id, texto, tipo) {
        const el = $(id);
        el.textContent = texto;
        el.dataset.tipo = tipo || "info";
    }

    function vacio(ul, texto) {
        ul.replaceChildren();
        const li = document.createElement("li");
        li.className = "vacio";
        li.textContent = texto;
        ul.appendChild(li);
    }

    function boton(texto, clase, accion) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = clase;
        b.textContent = texto;
        b.addEventListener("click", accion);
        return b;
    }

    /* ---------- Navegación ---------- */
    function irACaja() {
        document.body.dataset.vista = "caja";
        for (const id of ["navFinanzas", "navAlmacen", "navPanel", "navCaja"]) {
            const b = $(id);
            if (b) b.setAttribute("aria-selected", String(id === "navCaja"));
        }
        if (!cargado) cargar();
        else calcularDia();
    }
    nav.addEventListener("click", irACaja);
    for (const id of ["navFinanzas", "navAlmacen", "navPanel"]) {
        const b = $(id);
        if (b) b.addEventListener("click", () => nav.setAttribute("aria-selected", "false"));
    }

    /* ---------- Cierre de caja ---------- */
    async function monedasUsadas() {
        let lista = [];
        try { lista = await window.Nube.monedasPanel(); } catch (e) { /* sin servidor */ }
        if (!Array.isArray(lista) || !lista.length) lista = ["PEN"];
        const sel = $("cierreMoneda");
        const previa = sel.value;
        sel.replaceChildren();
        for (const c of lista) {
            const op = document.createElement("option");
            op.value = c;
            op.textContent = c;
            sel.appendChild(op);
        }
        if (lista.includes(previa)) sel.value = previa;
    }

    function calcularDia() {
        calculo = leerDia();
        return calculo;
    }

    async function leerDia() {
        const mio = ++turno;
        const fecha = $("cierreFecha").value;
        const codigo = $("cierreMoneda").value || "PEN";
        const suma = { ingresos: 0, gastos: 0 };
        let listo = false;
        delDia = { ingresos: 0, gastos: 0 };
        diaListo = false;
        if (/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            try {
                const ops = await window.Nube.listarOperaciones();
                for (const o of ops) {
                    if (o.fecha !== fecha || o.moneda !== codigo) continue;
                    if (o.tipo === "ingreso") suma.ingresos += Number(o.importe) || 0;
                    else if (o.tipo === "gasto") suma.gastos += Number(o.importe) || 0;
                }
                listo = true;
            } catch (e) { /* se muestra con ceros, pero no se puede guardar */ }
        }
        if (mio !== turno) return; // llegó tarde: ya se eligió otra fecha o moneda
        if (listo) {
            delDia.ingresos = Math.round(suma.ingresos * 100) / 100;
            delDia.gastos = Math.round(suma.gastos * 100) / 100;
        }
        diaListo = listo;
        pintarCalculo();
    }

    function esperado() {
        const inicial = numero("cierreInicial") || 0;
        const otros = numero("cierreOtros") || 0;
        return Math.round((inicial + delDia.ingresos - delDia.gastos - otros) * 100) / 100;
    }

    function pintarCalculo() {
        const codigo = $("cierreMoneda").value || "PEN";
        const dl = $("cierreCalculo");
        dl.replaceChildren();
        const contado = numero("cierreContado");
        const filas = [
            ["Ventas del día", moneda(delDia.ingresos, codigo)],
            ["Gastos del día", moneda(delDia.gastos, codigo)],
            ["Efectivo que debería haber", moneda(esperado(), codigo)]
        ];
        let estado = "";
        if ($("cierreContado").value !== "" && Number.isFinite(contado)) {
            const dif = Math.round((contado - esperado()) * 100) / 100;
            filas.push([dif === 0 ? "Cuadra exacto" : dif > 0 ? "Sobra" : "Falta", moneda(Math.abs(dif), codigo)]);
            estado = dif === 0 ? "bien" : dif > 0 ? "aviso" : "mal";
        }
        filas.forEach(([n, v], i) => {
            const fila = document.createElement("div");
            if (i === filas.length - 1 && estado) fila.dataset.estado = estado;
            const dt = document.createElement("dt");
            dt.textContent = n;
            const dd = document.createElement("dd");
            dd.textContent = v;
            fila.append(dt, dd);
            dl.appendChild(fila);
        });
    }

    function pintarCierres() {
        const ul = $("listaCierres");
        if (!cierres.length) return vacio(ul, "Aún no hay cierres guardados.");
        ul.replaceChildren();
        for (const c of cierres.slice(0, 15)) {
            const esp = Math.round((c.inicial + c.ingresos - c.gastos - c.otros_medios) * 100) / 100;
            const dif = Math.round((c.contado - esp) * 100) / 100;
            const li = document.createElement("li");
            li.dataset.estado = dif === 0 ? "bien" : dif > 0 ? "aviso" : "mal";
            const info = document.createElement("div");
            const t = document.createElement("strong");
            t.textContent = c.fecha + " · " + c.moneda;
            const d = document.createElement("span");
            d.textContent = dif === 0 ? "Cuadra exacto" : (dif > 0 ? "Sobra " : "Falta ") + moneda(Math.abs(dif), c.moneda);
            info.append(t, d);
            if (c.nota) {
                const n = document.createElement("small");
                n.textContent = c.nota;
                info.appendChild(n);
            }
            li.append(info, boton("Eliminar", "btn-secundario btn-chico", async () => {
                if (!confirm("¿Eliminar este cierre de caja?")) return;
                try {
                    await window.Nube.borrarCierre(c.id);
                    cierres = cierres.filter((x) => x.id !== c.id);
                    pintarCierres();
                } catch (e) { decir("mensajeCierre", e.message, "error"); }
            }));
            ul.appendChild(li);
        }
    }

    $("formCierre").addEventListener("input", (e) => {
        if (e.target.id === "cierreFecha" || e.target.id === "cierreMoneda") calcularDia();
        else pintarCalculo();
    });
    $("cierreMoneda").addEventListener("change", calcularDia);

    $("formCierre").addEventListener("submit", async (e) => {
        e.preventDefault();
        const enviar = e.submitter || $("formCierre").querySelector("button[type=submit]");
        enviar.disabled = true;
        /* Las ventas del día tienen que estar leídas antes de guardar */
        if (!diaListo) calcularDia();
        let ultimo;
        do { ultimo = calculo; await ultimo; } while (ultimo !== calculo);
        const datos = {
            fecha: $("cierreFecha").value,
            moneda: $("cierreMoneda").value || "PEN",
            inicial: numero("cierreInicial"),
            otros_medios: numero("cierreOtros") || 0,
            contado: numero("cierreContado"),
            ingresos: delDia.ingresos,
            gastos: delDia.gastos,
            nota: $("cierreNota").value
        };
        if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha) || datos.fecha > hoyLocal()
            || !(datos.inicial >= 0) || !(datos.contado >= 0) || !(datos.otros_medios >= 0)
            || datos.inicial > 1e8 || datos.contado > 1e8 || datos.otros_medios > 1e8) {
            decir("mensajeCierre", "Revisa los datos: un día que no sea futuro y montos de 0 o más.", "error");
            enviar.disabled = false;
            return;
        }
        if (!diaListo) {
            decir("mensajeCierre", "No se pudo cargar todo. Revisa tu conexión e inténtalo de nuevo.", "error");
            enviar.disabled = false;
            return;
        }
        try {
            await window.Nube.guardarCierre(datos);
            cierres = await window.Nube.listarCierres();
            pintarCierres();
            decir("mensajeCierre", "Cierre guardado.", "exito");
        } catch (err) {
            decir("mensajeCierre", err.message, "error");
        } finally {
            enviar.disabled = false;
        }
    });

    /* ---------- Proveedores ---------- */
    function saldos(p) {
        const porMoneda = {};
        for (const m of p.movimientos) {
            porMoneda[m.moneda] = (porMoneda[m.moneda] || 0) + (m.tipo === "compra" ? m.importe : -m.importe);
        }
        return Object.entries(porMoneda).map(([c, v]) => [c, Math.round(v * 100) / 100]).filter(([, v]) => v !== 0);
    }

    function formMovimiento(p, monedaPorDefecto) {
        const f = document.createElement("form");
        f.className = "prov-mov";
        const tipo = document.createElement("select");
        for (const [v, t] of [["compra", "Compré a crédito"], ["pago", "Le pagué"]]) {
            const op = document.createElement("option");
            op.value = v;
            op.textContent = t;
            tipo.appendChild(op);
        }
        tipo.setAttribute("aria-label", "Tipo de movimiento");
        const importe = document.createElement("input");
        importe.type = "number";
        importe.inputMode = "decimal";
        importe.min = "0.01";
        importe.max = "100000000";
        importe.step = "0.01";
        importe.required = true;
        importe.placeholder = "Monto";
        importe.setAttribute("aria-label", "Monto");
        const mon = document.createElement("input");
        mon.value = monedaPorDefecto;
        mon.maxLength = 3;
        mon.size = 4;
        mon.pattern = "[A-Za-z]{3}";
        mon.setAttribute("aria-label", "Moneda");
        const nota = document.createElement("input");
        nota.maxLength = 120;
        nota.placeholder = "Nota (opcional)";
        nota.setAttribute("aria-label", "Nota");
        const enviar = document.createElement("button");
        enviar.type = "submit";
        enviar.className = "btn-chico";
        enviar.textContent = "Anotar";
        f.append(tipo, importe, mon, nota, enviar);
        f.addEventListener("submit", async (e) => {
            e.preventDefault();
            const valor = Math.round(Number(importe.value) * 100) / 100;
            const codigo = mon.value.trim().toUpperCase();
            if (!(valor > 0) || valor > 1e8 || !/^[A-Z]{3}$/.test(codigo)) {
                decir("mensajeProveedor", "Escribe un monto mayor que cero y una moneda de 3 letras (ej.: PEN).", "error");
                return;
            }
            enviar.disabled = true;
            try {
                const mov = await window.Nube.registrarMovProveedor({ proveedor_id: p.id, tipo: tipo.value, importe: valor, moneda: codigo, fecha: hoyLocal(), nota: nota.value });
                p.movimientos.unshift(mov);
                pintarProveedores();
                decir("mensajeProveedor", "Movimiento anotado.", "exito");
            } catch (err) {
                decir("mensajeProveedor", err.message, "error");
                enviar.disabled = false;
            }
        });
        return f;
    }

    function pintarProveedores() {
        const ul = $("listaProveedores");
        if (!proveedores.length) return vacio(ul, "Aún no tienes proveedores.");
        const monedaBase = $("cierreMoneda").value || "PEN";
        ul.replaceChildren();
        for (const p of proveedores) {
            const li = document.createElement("li");
            const cab = document.createElement("div");
            cab.className = "prov-cab";
            const nombre = document.createElement("strong");
            nombre.textContent = p.nombre;
            const saldo = document.createElement("span");
            saldo.className = "prov-saldo";
            const s = saldos(p);
            if (!s.length) {
                saldo.textContent = "Al día";
                saldo.dataset.estado = "bien";
            } else {
                saldo.textContent = s.map(([c, v]) => (v > 0 ? "Le debes " : "Te debe ") + moneda(Math.abs(v), c)).join(" · ");
                saldo.dataset.estado = s.some(([, v]) => v > 0) ? "mal" : "aviso";
            }
            cab.append(nombre, saldo);
            if (p.telefono) {
                const tel = document.createElement("a");
                tel.href = "tel:" + p.telefono.replace(/[^0-9+]/g, "");
                tel.textContent = p.telefono;
                tel.className = "prov-tel";
                cab.appendChild(tel);
            }
            li.appendChild(cab);
            li.appendChild(formMovimiento(p, s.length ? s[0][0] : monedaBase));

            if (p.movimientos.length) {
                const det = document.createElement("details");
                const sum = document.createElement("summary");
                sum.textContent = "Ver movimientos (" + p.movimientos.length + ")";
                det.appendChild(sum);
                const lista = document.createElement("ul");
                lista.className = "prov-movs";
                for (const m of p.movimientos.slice(0, 50)) {
                    const fila = document.createElement("li");
                    const txt = document.createElement("span");
                    txt.textContent = m.fecha + " · " + (m.tipo === "compra" ? "Compra a crédito " : "Pago ") + moneda(m.importe, m.moneda) + (m.nota ? " · " + m.nota : "");
                    fila.append(txt, boton("Quitar", "btn-secundario btn-chico", async () => {
                        if (!confirm("¿Quitar este movimiento?")) return;
                        try {
                            await window.Nube.borrarMovProveedor(m.id);
                            p.movimientos = p.movimientos.filter((x) => x.id !== m.id);
                            pintarProveedores();
                        } catch (e) { decir("mensajeProveedor", e.message, "error"); }
                    }));
                    lista.appendChild(fila);
                }
                det.appendChild(lista);
                li.appendChild(det);
            }

            li.appendChild(boton("Eliminar proveedor", "btn-peligro btn-chico", async () => {
                if (!confirm("¿Eliminar a " + p.nombre + " y todos sus movimientos? No se puede deshacer.")) return;
                try {
                    await window.Nube.borrarProveedor(p.id);
                    proveedores = proveedores.filter((x) => x.id !== p.id);
                    pintarProveedores();
                } catch (e) { decir("mensajeProveedor", e.message, "error"); }
            }));
            ul.appendChild(li);
        }
    }

    $("formProveedor").addEventListener("submit", async (e) => {
        e.preventDefault();
        const nombre = $("provNombre").value.trim();
        const telefono = $("provTelefono").value.trim();
        if (!nombre || nombre.length > 80 || !/^[0-9+ ()-]{0,20}$/.test(telefono)) {
            decir("mensajeProveedor", "Escribe el nombre (máximo 80 letras) y un teléfono válido o déjalo vacío.", "error");
            return;
        }
        const b = e.submitter || $("formProveedor").querySelector("button[type=submit]");
        b.disabled = true;
        try {
            const p = await window.Nube.crearProveedor({ nombre, telefono });
            proveedores.push(p);
            proveedores.sort((a, c) => a.nombre.localeCompare(c.nombre));
            $("formProveedor").reset();
            pintarProveedores();
            decir("mensajeProveedor", "Proveedor agregado.", "exito");
        } catch (err) {
            decir("mensajeProveedor", err.message, "error");
        } finally {
            b.disabled = false;
        }
    });

    /* ---------- Carga ---------- */
    async function cargar() {
        cargado = true;
        if (!$("cierreFecha").value) $("cierreFecha").value = hoyLocal();
        $("cierreFecha").max = hoyLocal();
        await monedasUsadas();
        const [c, p] = await Promise.allSettled([window.Nube.listarCierres(), window.Nube.listarProveedores()]);
        cierres = c.status === "fulfilled" ? c.value : [];
        proveedores = p.status === "fulfilled" ? p.value : [];
        if (c.status === "rejected" || p.status === "rejected") {
            decir("mensajeCierre", "No se pudo cargar todo. Revisa tu conexión e inténtalo de nuevo.", "error");
            cargado = false;
        }
        pintarCierres();
        pintarProveedores();
        await calcularDia();
    }

    /* Al cambiar de cuenta se vuelve a cargar */
    if (typeof window.Nube.alCambiarSesion === "function") {
        window.Nube.alCambiarSesion((evento) => {
            if (evento !== "SIGNED_OUT") return;
            cargado = false;
            cierres = [];
            proveedores = [];
        });
    }
})();
