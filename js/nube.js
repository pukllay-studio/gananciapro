"use strict";

/* Capa de acceso a Supabase (cuentas y operaciones de cada cliente).
   El resto de la app solo habla con window.Nube; nunca con Supabase directamente. */
(function () {
    const cfg = window.GANANCIAPRO_CONFIG;

    if (!cfg || !window.supabase || typeof window.supabase.createClient !== "function") {
        console.error("No se pudo cargar el sistema de cuentas (falta supabase-js o config.js).");
        window.Nube = null;
        return;
    }

    const cliente = window.supabase.createClient(
        cfg.SUPABASE_URL,
        cfg.SUPABASE_CLAVE_PUBLICA,
        {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        }
    );

    const COLUMNAS_BASE = "id, fecha, tipo, descripcion, importe, moneda";
    /* La categoría necesita el SQL 11; si aún no está instalado se trabaja sin ella */
    let categoriasActivas = true;
    let sondeoCategorias = null;
    const columnasOp = () => categoriasActivas ? COLUMNAS_BASE + ", categoria" : COLUMNAS_BASE;
    function detectarCategorias() {
        if (!sondeoCategorias) {
            sondeoCategorias = cliente.from("operaciones").select("categoria").limit(1)
                .then(({ error }) => { if (error) categoriasActivas = false; })
                .catch(() => { categoriasActivas = false; });
        }
        return sondeoCategorias;
    }
    const COLUMNAS_BASE_PRODUCTO = "id, nombre, talla, color, codigo, stock, activo, categoria_id";
    /* La foto necesita el SQL 06; si aún no está instalado se trabaja sin fotos */
    let fotosActivas = true;
    const columnasProducto = () => fotosActivas ? COLUMNAS_BASE_PRODUCTO + ", imagen_path" : COLUMNAS_BASE_PRODUCTO;
    const faltaColumnaFoto = (error) => Boolean(error) && /imagen_path/i.test(String(error.message || ""));
    const FOTOS_CACHE = new Map();
    const TAMANO_PAGINA = 1000;
    const TAMANO_LOTE = 500;

    /* Mensajes claros para el cliente (sin revelar detalles técnicos) */
    function traducirError(error) {
        const texto = String(error?.message || error || "").toLowerCase();
        const codigo = String(error?.code || "").toLowerCase();

        /* Mensajes escritos por nuestras funciones del servidor (ya vienen en español) */
        if (codigo === "p0001" && error?.message) {
            return error.message;
        }
        if (codigo === "23505") {
            return "Ya existe un registro igual (mismo nombre, talla y color, o el mismo código).";
        }
        if (codigo === "23514" || codigo === "22001") {
            return "Algún dato no cumple los límites permitidos. Revísalo.";
        }
        if (codigo === "pgrst205" || codigo === "42p01") {
            return "El almacén aún no está activado en tu base de datos.";
        }
        if (codigo === "42501") {
            return texto.includes("row-level security")
                ? "Tu prueba terminó o tu suscripción no está activa. Suscríbete para seguir registrando."
                : "No tienes permiso para realizar esta acción.";
        }

        if (texto.includes("invalid login credentials")) {
            return "Correo o contraseña incorrectos.";
        }
        if (texto.includes("email not confirmed")) {
            return "Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.";
        }
        if (codigo === "over_email_send_rate_limit" || texto.includes("email rate limit")) {
            return "Se alcanzó el límite de correos por ahora. Inténtalo más tarde.";
        }
        if (codigo === "over_request_rate_limit" || texto.includes("rate limit") || error?.status === 429) {
            return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
        }
        if (codigo === "weak_password" || texto.includes("password should")) {
            return "La contraseña es demasiado débil. Usa al menos 10 caracteres con letras y números.";
        }
        if (texto.includes("captcha")) {
            return "No se pudo verificar que eres una persona. Inténtalo de nuevo.";
        }
        if (texto.includes("failed to fetch") || texto.includes("network")) {
            return "No hay conexión con el servidor. Revisa tu internet.";
        }
        if (texto.includes("jwt") || texto.includes("session")) {
            return "Tu sesión venció. Inicia sesión de nuevo.";
        }

        console.error("Error de Supabase:", error);
        return "Ocurrió un error. Inténtalo de nuevo.";
    }

    function comprobar(resultado) {
        if (resultado?.error) {
            throw new Error(traducirError(resultado.error));
        }
        return resultado;
    }

    function aOperacion(fila) {
        return {
            id: fila.id,
            fecha: fila.fecha,
            tipo: fila.tipo,
            descripcion: fila.descripcion,
            importe: Number(fila.importe),
            moneda: fila.moneda,
            categoria: String(fila.categoria || "")
        };
    }

    function aFila(operacion) {
        const fila = {
            fecha: operacion.fecha,
            tipo: operacion.tipo,
            descripcion: operacion.descripcion,
            importe: operacion.importe,
            moneda: operacion.moneda
        };
        if (categoriasActivas && operacion.categoria) fila.categoria = String(operacion.categoria).slice(0, 30);
        return fila;
    }

    const Nube = {
        /* ----- Sesión ----- */
        async obtenerSesion() {
            const { data } = comprobar(await cliente.auth.getSession());
            return data.session;
        },

        alCambiarSesion(callback) {
            return cliente.auth.onAuthStateChange((evento, sesion) => callback(evento, sesion));
        },

        async registrar(correo, clave, versionPolitica, captchaToken) {
            const opciones = {
                data: {
                    acepto_politica: versionPolitica,
                    acepto_en: new Date().toISOString()
                }
            };

            if (location.protocol === "https:") {
                opciones.emailRedirectTo = location.origin + location.pathname;
            }

            if (captchaToken) {
                opciones.captchaToken = captchaToken;
            }

            comprobar(await cliente.auth.signUp({ email: correo, password: clave, options: opciones }));
        },

        async iniciarSesion(correo, clave, captchaToken) {
            const credenciales = { email: correo, password: clave };

            if (captchaToken) {
                credenciales.options = { captchaToken };
            }

            comprobar(await cliente.auth.signInWithPassword(credenciales));
        },

        /* Entrar con Google (solo desde la página publicada con HTTPS, o localhost) */
        async iniciarConGoogle() {
            const permitido =
                location.protocol === "https:" ||
                location.hostname === "localhost" ||
                location.hostname === "127.0.0.1";

            if (!permitido) {
                throw new Error(
                    "Entrar con Google solo funciona desde la página publicada, no desde un archivo local."
                );
            }

            comprobar(
                await cliente.auth.signInWithOAuth({
                    provider: "google",
                    options: {
                        redirectTo: location.origin + location.pathname,
                        queryParams: { prompt: "select_account" }
                    }
                })
            );
        },

        async cerrarSesion() {
            await cliente.auth.signOut();
        },

        async recuperarClave(correo, captchaToken) {
            const opciones = {};

            if (location.protocol === "https:") {
                opciones.redirectTo = location.origin + location.pathname;
            }

            if (captchaToken) {
                opciones.captchaToken = captchaToken;
            }

            comprobar(await cliente.auth.resetPasswordForEmail(correo, opciones));
        },

        async cambiarClave(nuevaClave) {
            comprobar(await cliente.auth.updateUser({ password: nuevaClave }));
        },

        /* ----- Suscripción (solo lectura: la escribe el servidor) ----- */
        async miAcceso() {
            const { data } = comprobar(
                await cliente.from("suscripciones").select("estado, prueba_hasta, acceso_hasta").maybeSingle()
            );
            return data;
        },

        /* Plan de la cuenta y sus límites (null si el paso 14 de SQL aún no está instalado) */
        async miPlan() {
            const { data, error } = await cliente.rpc("mi_plan");
            if (error || !data || typeof data.plan !== "string") return null;
            return { plan: data.plan, variantes: data.variantes ?? null, gastosFijos: data.gastos_fijos ?? null, operacionesMes: data.operaciones_mes ?? null, operacionesUsadas: data.operaciones_usadas ?? 0 };
        },

        /* Abre el pago de Polar: lo crea una función del servidor con la sesión del cliente */
        async crearPago(plan) {
            const { data } = comprobar(await cliente.auth.getSession());
            const token = data.session?.access_token;

            if (!token) throw new Error("Tu sesión venció. Inicia sesión de nuevo.");

            let respuesta;

            try {
                respuesta = await fetch(`${cfg.SUPABASE_URL}/functions/v1/crear-pago`, {
                    method: "POST",
                    headers: {
                        apikey: cfg.SUPABASE_CLAVE_PUBLICA,
                        authorization: `Bearer ${token}`,
                        "content-type": "application/json"
                    },
                    body: JSON.stringify({ plan: plan === "premium" ? "premium" : "estandar" })
                });
            } catch (error) {
                throw new Error("No hay conexión con el servidor. Revisa tu internet.");
            }

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                const fallo = new Error(resultado.mensaje || "No se pudo abrir el pago. Inténtalo de nuevo.");
                if (resultado.portal === true) fallo.portal = true;
                throw fallo;
            }

            return resultado.url;
        },

        /* Portal de Polar: cancelar, cambiar tarjeta y ver facturas (lo abre una función del servidor) */
        async abrirPortal() {
            const { data } = comprobar(await cliente.auth.getSession());
            const token = data.session?.access_token;

            if (!token) throw new Error("Tu sesión venció. Inicia sesión de nuevo.");

            let respuesta;

            try {
                respuesta = await fetch(`${cfg.SUPABASE_URL}/functions/v1/gestionar-suscripcion`, {
                    method: "POST",
                    headers: {
                        apikey: cfg.SUPABASE_CLAVE_PUBLICA,
                        authorization: `Bearer ${token}`,
                        "content-type": "application/json"
                    },
                    body: "{}"
                });
            } catch (error) {
                throw new Error("No hay conexión con el servidor. Revisa tu internet.");
            }

            const resultado = await respuesta.json().catch(() => ({}));

            if (!respuesta.ok) {
                throw new Error(resultado.mensaje || "No se pudo abrir el portal. Inténtalo de nuevo.");
            }

            return resultado.url;
        },

        /* ----- Consentimiento ----- */
        async tieneConsentimiento() {
            const { data } = comprobar(
                await cliente.from("consentimientos").select("id").limit(1)
            );
            return Array.isArray(data) && data.length > 0;
        },

        async registrarConsentimiento(version) {
            comprobar(
                await cliente.from("consentimientos").insert([{ version_politica: String(version) }])
            );
        },

        /* ----- Resumen del Panel calculado en la base de datos (sql/05) ----- */
        async resumenPanel(mes, moneda) {
            const { data } = comprobar(
                await cliente.rpc("resumen_panel", { p_mes: `${mes}-01`, p_moneda: moneda })
            );
            return data;
        },

        /* Totales por día entre dos fechas (YYYY-MM-DD), para el gráfico de 3 meses y año */
        /* Gastos (o ingresos) del mes por categoría; requiere el SQL 11 */
        async resumenCategorias(mes, moneda, tipo) {
            const { data } = comprobar(
                await cliente.rpc("resumen_categorias", { p_mes: `${mes}-01`, p_moneda: moneda, p_tipo: tipo || "gasto" })
            );
            return data;
        },

        async resumenRango(desde, hasta, moneda) {
            const { data } = comprobar(
                await cliente.rpc("resumen_rango", { p_desde: desde, p_hasta: hasta, p_moneda: moneda })
            );
            return Array.isArray(data) ? data : [];
        },

        async monedasPanel() {
            const { data } = comprobar(await cliente.rpc("panel_monedas"));
            return Array.isArray(data) ? data : [];
        },

        /* ----- Operaciones (cada cliente solo ve las suyas: RLS) ----- */
        async listarOperaciones(filtro) {
            const todas = [];
            await detectarCategorias();

            for (let desde = 0; ; desde += TAMANO_PAGINA) {
                let consulta = cliente.from("operaciones").select(columnasOp());
                /* filtro opcional { fecha, moneda }: el cierre de caja solo necesita un día */
                if (filtro) consulta = consulta.eq("fecha", filtro.fecha).eq("moneda", filtro.moneda);

                const { data } = comprobar(
                    await consulta
                        .order("fecha", { ascending: true })
                        .order("creado_en", { ascending: true })
                        .order("id", { ascending: true }) /* desempate: una importación CSV comparte creado_en */
                        .range(desde, desde + TAMANO_PAGINA - 1)
                );

                todas.push(...data.map(aOperacion));

                if (data.length < TAMANO_PAGINA) break;
            }

            return todas;
        },

        /* Corrige una operación propia (la base de datos exige que sea tuya y que tengas acceso) */
        async actualizarOperacion(id, operacion) {
            const fila = aFila(operacion);
            if (categoriasActivas) fila.categoria = String(operacion.categoria || "").slice(0, 30);
            const { data } = comprobar(
                await cliente.from("operaciones").update(fila).eq("id", id).select(columnasOp()).single()
            );
            return aOperacion(data);
        },

        /* ----- Gastos fijos (SQL 13). Si la tabla aún no existe, devuelven null / 0 ----- */
        async listarGastosFijos() {
            const { data, error } = await cliente
                .from("gastos_fijos")
                .select("id, descripcion, categoria, importe, moneda, dia, activo")
                .order("dia", { ascending: true })
                .order("creado_en", { ascending: true });
            if (error) return null;
            return data.map((f) => ({ ...f, importe: Number(f.importe) }));
        },

        async crearGastoFijo(fijo) {
            const { data } = comprobar(
                await cliente.from("gastos_fijos").insert([{
                    descripcion: fijo.descripcion,
                    categoria: String(fijo.categoria || "").slice(0, 30),
                    importe: fijo.importe,
                    moneda: fijo.moneda,
                    dia: fijo.dia,
                    ultimo_mes: fijo.ultimo_mes || null
                }]).select("id, descripcion, categoria, importe, moneda, dia, activo").single()
            );
            return { ...data, importe: Number(data.importe) };
        },

        async cambiarActivoGastoFijo(id, activo) {
            comprobar(await cliente.from("gastos_fijos").update({ activo }).eq("id", id));
        },

        async borrarGastoFijo(id) {
            comprobar(await cliente.from("gastos_fijos").delete().eq("id", id));
        },

        /* ---------- Proveedores (compras a crédito y pagos) ---------- */
        async listarProveedores() {
            const [prov, movs] = await Promise.all([
                cliente.from("proveedores").select("id, nombre, telefono, nota").order("nombre", { ascending: true }).limit(500),
                cliente.from("proveedor_movimientos").select("id, proveedor_id, tipo, importe, moneda, fecha, nota")
                    .order("fecha", { ascending: false }).order("creado_en", { ascending: false }).limit(5000)
            ]);
            comprobar(prov);
            comprobar(movs);
            return prov.data.map((p) => ({
                ...p,
                movimientos: movs.data.filter((m) => m.proveedor_id === p.id).map((m) => ({ ...m, importe: Number(m.importe) }))
            }));
        },

        async crearProveedor(p) {
            const { data } = comprobar(
                await cliente.from("proveedores").insert([{
                    nombre: String(p.nombre || "").trim().slice(0, 80),
                    telefono: String(p.telefono || "").trim().slice(0, 20),
                    nota: String(p.nota || "").trim().slice(0, 200)
                }]).select("id, nombre, telefono, nota").single()
            );
            return { ...data, movimientos: [] };
        },

        async borrarProveedor(id) {
            comprobar(await cliente.from("proveedores").delete().eq("id", id));
        },

        async registrarMovProveedor(m) {
            const { data } = comprobar(
                await cliente.from("proveedor_movimientos").insert([{
                    proveedor_id: m.proveedor_id,
                    tipo: m.tipo,
                    importe: m.importe,
                    moneda: m.moneda,
                    fecha: m.fecha,
                    nota: String(m.nota || "").trim().slice(0, 120)
                }]).select("id, proveedor_id, tipo, importe, moneda, fecha, nota").single()
            );
            return { ...data, importe: Number(data.importe) };
        },

        async borrarMovProveedor(id) {
            comprobar(await cliente.from("proveedor_movimientos").delete().eq("id", id));
        },

        /* ---------- Cierre de caja ---------- */
        async listarCierres() {
            const { data } = comprobar(
                await cliente.from("cierres_caja")
                    .select("id, fecha, moneda, inicial, ingresos, gastos, otros_medios, contado, nota")
                    .order("fecha", { ascending: false }).limit(60)
            );
            const n = (v) => Number(v);
            return data.map((c) => ({ ...c, inicial: n(c.inicial), ingresos: n(c.ingresos), gastos: n(c.gastos), otros_medios: n(c.otros_medios), contado: n(c.contado) }));
        },

        /* Un cierre por día y moneda: si ya existe, se reemplaza */
        async guardarCierre(c) {
            comprobar(
                await cliente.from("cierres_caja").upsert([{
                    fecha: c.fecha, moneda: c.moneda, inicial: c.inicial, ingresos: c.ingresos, gastos: c.gastos,
                    otros_medios: c.otros_medios, contado: c.contado, nota: String(c.nota || "").trim().slice(0, 200)
                }], { onConflict: "user_id,fecha,moneda" })
            );
        },

        async borrarCierre(id) {
            comprobar(await cliente.from("cierres_caja").delete().eq("id", id));
        },

        /* Productos con stock que no se venden hace N días */
        async productosSinMovimiento(dias) {
            const { data } = comprobar(await cliente.rpc("almacen_sin_movimiento", { p_dias: dias }));
            return data || [];
        },

        /* Registra los gastos fijos que toquen este mes. Devuelve cuántos se crearon (0 si no aplica). */
        async generarGastosFijos(hoy) {
            const { data, error } = await cliente.rpc("generar_gastos_fijos", { p_hoy: hoy });
            return error ? 0 : Number(data) || 0;
        },

        async crearOperacion(operacion) {
            const { data } = comprobar(
                await cliente.from("operaciones").insert([aFila(operacion)]).select(columnasOp()).single()
            );
            return aOperacion(data);
        },

        /* Inserta por lotes; si un lote falla, deshace lo ya insertado (no deja datos a medias). */
        async crearOperaciones(lista) {
            const creadas = [];

            try {
                for (let i = 0; i < lista.length; i += TAMANO_LOTE) {
                    const lote = lista.slice(i, i + TAMANO_LOTE).map(aFila);
                    const { data } = comprobar(
                        await cliente.from("operaciones").insert(lote).select(columnasOp())
                    );
                    creadas.push(...data.map(aOperacion));
                }
            } catch (error) {
                if (creadas.length > 0) {
                    try {
                        await Nube.borrarOperaciones(creadas.map((operacion) => operacion.id));
                    } catch (errorDeshacer) {
                        console.error("No se pudo deshacer la carga parcial:", errorDeshacer);
                    }
                }
                throw error;
            }

            return creadas;
        },

        async borrarOperacion(id) {
            const { data } = comprobar(
                await cliente.from("operaciones").delete().eq("id", id).select("id")
            );

            if (!Array.isArray(data) || data.length === 0) {
                throw new Error("No se encontró la operación o no tienes permiso para borrarla.");
            }
        },

        async borrarOperaciones(ids) {
            for (let i = 0; i < ids.length; i += 100) {
                comprobar(
                    await cliente.from("operaciones").delete().in("id", ids.slice(i, i + 100))
                );
            }
        },

        /* ----- Almacén ----- */
        async listarCategorias() {
            const { data } = comprobar(
                await cliente.from("almacen_categorias").select("id, nombre, activa").order("nombre")
            );
            return data;
        },

        async crearCategoria(nombre) {
            const { data } = comprobar(
                await cliente.from("almacen_categorias").insert([{ nombre }]).select("id, nombre, activa").single()
            );
            return data;
        },

        async listarProductos() {
            const todos = [];

            for (let desde = 0; ; desde += TAMANO_PAGINA) {
                let respuesta = await cliente
                    .from("almacen_productos")
                    .select(columnasProducto())
                    .order("nombre", { ascending: true })
                    .range(desde, desde + TAMANO_PAGINA - 1);

                if (respuesta.error && fotosActivas && faltaColumnaFoto(respuesta.error)) {
                    fotosActivas = false;
                    respuesta = await cliente
                        .from("almacen_productos")
                        .select(columnasProducto())
                        .order("nombre", { ascending: true })
                        .range(desde, desde + TAMANO_PAGINA - 1);
                }

                const { data } = comprobar(respuesta);

                todos.push(...data);

                if (data.length < TAMANO_PAGINA) break;
            }

            return todos;
        },

        async crearProducto(producto) {
            const { data } = comprobar(
                await cliente.from("almacen_productos").insert([producto]).select(columnasProducto()).single()
            );
            return data;
        },

        /* Producto con varias tallas, todo o nada (sql/07). Devuelve la lista creada. */
        async crearProductoConTallas(datos) {
            const { data } = comprobar(
                await cliente.rpc("almacen_crear_producto_con_tallas", {
                    p_nombre: datos.nombre,
                    p_categoria_id: datos.categoria_id || null,
                    p_color: datos.color || "",
                    p_codigo_base: datos.codigo_base || null,
                    p_imagen_path: datos.imagen_path || null,
                    p_tallas: datos.tallas
                })
            );
            return data;
        },

        /* Elimina un producto sin ventas (sql/08) y borra su foto si ya nadie la usa */
        async eliminarProducto(id) {
            const { data } = comprobar(await cliente.rpc("almacen_eliminar_producto", { p_producto_id: id }));
            if (data && data.imagen_path) await this.borrarFoto(data.imagen_path);
            return true;
        },

        /* Costo por unidad (SQL 12). undefined = no disponible todavía */
        async costoProducto(id) {
            const { data, error } = await cliente.from("almacen_productos").select("costo").eq("id", id).maybeSingle();
            if (error || !data) return undefined;
            return data.costo === null ? null : Number(data.costo);
        },

        async ponerCostoProductos(ids, costo) {
            comprobar(await cliente.from("almacen_productos").update({ costo }).in("id", ids));
        },

        async resumenAlmacen(mes, moneda) {
            const { data } = comprobar(
                await cliente.rpc("resumen_almacen", { p_mes: `${mes}-01`, p_moneda: moneda })
            );
            return data;
        },

        async actualizarProducto(id, cambios) {
            const { data } = comprobar(
                await cliente.from("almacen_productos").update(cambios).eq("id", id).select(columnasProducto()).single()
            );
            return data;
        },

        /* ----- Fotos de producto (almacenamiento privado, carpeta propia) ----- */
        fotosDisponibles() {
            return fotosActivas;
        },

        async subirFoto(blob) {
            const { data } = comprobar(await cliente.auth.getSession());
            const usuario = data.session && data.session.user && data.session.user.id;
            if (!usuario) throw new Error("Tu sesión terminó. Vuelve a entrar.");

            const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
            const ruta = `${usuario}/${crypto.randomUUID()}.${ext}`;
            const { error } = await cliente.storage.from("productos").upload(ruta, blob, {
                contentType: blob.type,
                cacheControl: "3600",
                upsert: false
            });
            if (error) throw new Error("No se pudo subir la foto. Revisa que el paso SQL de fotos esté instalado.");
            return ruta;
        },

        async borrarFoto(ruta) {
            if (!ruta) return;
            FOTOS_CACHE.delete(ruta);
            try {
                await cliente.storage.from("productos").remove([ruta]);
            } catch (e) {
                /* Si no se puede borrar ahora, queda sin uso y no afecta al cliente */
            }
        },

        async urlFoto(ruta) {
            if (!ruta) return "";
            const guardada = FOTOS_CACHE.get(ruta);
            if (guardada && guardada.hasta > Date.now()) return guardada.url;

            const { data, error } = await cliente.storage.from("productos").createSignedUrl(ruta, 3600);
            if (error || !data) return "";
            FOTOS_CACHE.set(ruta, { url: data.signedUrl, hasta: Date.now() + 50 * 60 * 1000 });
            return data.signedUrl;
        },

        /* Entradas, pérdidas, daños, uso interno y ajustes (devuelve el stock nuevo) */
        async registrarMovimiento(productoId, tipo, cantidad, nota) {
            const { data } = comprobar(
                await cliente.rpc("almacen_registrar_movimiento", {
                    p_producto_id: productoId,
                    p_tipo: tipo,
                    p_cantidad: cantidad,
                    p_nota: nota || null
                })
            );
            return data;
        },

        /* Venta atómica: descuenta stock y crea el ingreso en Finanzas (todo o nada) */
        async registrarVenta(productos, importe, fecha, moneda, descripcion) {
            const { data } = comprobar(
                await cliente.rpc("almacen_registrar_venta", {
                    p_productos: productos,
                    p_importe: importe,
                    p_fecha: fecha,
                    p_moneda: moneda,
                    p_descripcion: descripcion
                })
            );
            return data;
        },

        /* Historial de movimientos (más recientes primero), por páginas */
        async listarMovimientos({ desde = 0, limite = 50, productoId = "", tipo = "" } = {}) {
            let consulta = cliente
                .from("almacen_movimientos")
                .select("id, producto_id, venta_id, tipo, cantidad, stock_anterior, stock_nuevo, nota, creado_en")
                .order("creado_en", { ascending: false })
                .range(desde, desde + limite - 1);

            if (productoId) consulta = consulta.eq("producto_id", productoId);
            if (tipo) consulta = consulta.eq("tipo", tipo);

            const { data } = comprobar(await consulta);
            return data;
        },

        /* ----- Derecho de eliminación ----- */
        async eliminarCuenta() {
            const { data: sesion } = comprobar(await cliente.auth.getSession());
            const usuario = sesion.session && sesion.session.user && sesion.session.user.id;

            // No se elimina una cuenta que todavía paga una suscripción (sql/09 lo vuelve a comprobar)
            try {
                const { data: sus } = await cliente.from("suscripciones").select("estado").maybeSingle();
                if (sus && sus.estado === "activa") {
                    throw new Error("Tienes una suscripción activa. Cancélala primero en «Gestionar suscripción» y luego elimina tu cuenta.");
                }
            } catch (e) {
                if (/suscripci/i.test(e.message || "")) throw e;
            }

            // Las fotos están en el almacenamiento y no se borran solas con la cuenta
            if (usuario) {
                try {
                    for (let vuelta = 0; vuelta < 50; vuelta++) {
                        const { data } = await cliente.storage.from("productos").list(usuario, { limit: 100 });
                        if (!data || !data.length) break;
                        await cliente.storage.from("productos").remove(data.map((f) => `${usuario}/${f.name}`));
                    }
                } catch (e) {
                    /* Si el almacenamiento de fotos no existe, no hay nada que borrar */
                }
            }

            comprobar(await cliente.rpc("eliminar_mi_cuenta"));

            try {
                await cliente.auth.signOut();
            } catch (error) {
                /* La cuenta ya no existe; se ignora */
            }
        },

        /* Todos los datos del usuario, para descargarlos (derecho de portabilidad) */
        async exportarTodo() {
            const tablas = ["operaciones", "gastos_fijos", "proveedores", "proveedor_movimientos", "cierres_caja", "almacen_categorias", "almacen_productos", "almacen_ventas",
                "almacen_venta_detalles", "almacen_movimientos", "consentimientos", "suscripciones"];
            const LIMITE = 100000;
            const salida = { generado_en: new Date().toISOString(), version: 1, completo: true, errores: [] };

            for (const tabla of tablas) {
                const filas = [];
                /* Orden estable: sin ORDER BY, .range() puede repetir u omitir filas entre páginas */
                const orden = tabla === "suscripciones" ? "user_id" : "id";
                try {
                    let desde = 0;
                    for (; desde < LIMITE; desde += 1000) {
                        const { data, error } = await cliente.from(tabla).select("*").order(orden).range(desde, desde + 999);
                        if (error) throw error;
                        filas.push(...data);
                        if (data.length < 1000) break;
                    }
                    if (desde >= LIMITE) throw new Error(`más de ${LIMITE} filas`);
                } catch (e) {
                    /* No se oculta: un respaldo con una tabla fallida queda marcado como incompleto */
                    salida.completo = false;
                    salida.errores.push({ tabla, mensaje: String((e && e.message) || e).slice(0, 200) });
                }
                salida[tabla] = filas;
            }

            return salida;
        }
    };

    window.Nube = Object.freeze(Nube);
})();
