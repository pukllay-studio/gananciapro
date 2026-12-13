"use strict";

/* Idioma de GananciaPro (es, en, pt, fr, zh).
   - Se guarda en su propia clave (gananciapro_idioma); NO toca los datos.
   - Traduce el texto de la página y los mensajes que genera la app.
   - Lo que no esté en el diccionario se queda en español (nunca se rompe nada).
   - Los datos del usuario (nombres de productos, descripciones…) no se traducen. */
(function () {
    const VALIDOS = ["es", "en", "pt", "fr", "zh"];
    const CLAVE = "gananciapro_idioma";
    const raiz = document.documentElement;

    function leerGuardado() {
        try {
            const v = localStorage.getItem(CLAVE);
            if (VALIDOS.includes(v)) return v;
        } catch (e) { /* sin almacenamiento */ }
        const nav = (navigator.language || "es").toLowerCase();
        return nav.startsWith("es") ? "es" : nav.startsWith("pt") ? "pt" : nav.startsWith("fr") ? "fr" : nav.startsWith("zh") ? "zh" : "en";
    }

    let idioma = leerGuardado();
    raiz.setAttribute("lang", idioma);

    /* ---------- Diccionario exacto (español → inglés) ---------- */
    const D = {
"Dictar por voz": "Dictate by voice",
"Escuchando… (toca para parar)": "Listening… (tap to stop)",
"Habla ahora.": "Speak now.",
"Ej.: «vendí 3 gaseosas a 2 soles» o «gasté 20 soles en pasajes».": "Spanish dictation, e.g. “vendí 3 gaseosas a 2 soles”.",
"No diste permiso al micrófono. Actívalo en el candado de la barra de direcciones.": "Microphone permission was denied. Enable it from the padlock in the address bar.",
"No se pudo escuchar. Revisa tu micrófono e inténtalo de nuevo.": "Could not listen. Check your microphone and try again.",
"Caja": "Cash",
"Caja y proveedores": "Cash and suppliers",
"Cierre de caja": "Cash closing",
"Al final del día cuenta el efectivo y compáralo con lo que registraste. Así sabes si falta o sobra dinero.": "At the end of the day count your cash and compare it with what you recorded. That way you know if money is missing or left over.",
"Día": "Day",
"Efectivo al abrir": "Cash at opening",
"Cobrado por Yape, Plin o tarjeta": "Collected by card or digital wallet",
"Efectivo contado al cerrar": "Cash counted at closing",
"Nota (opcional)": "Note (optional)",
"Guardar cierre": "Save closing",
"Últimos cierres": "Recent closings",
"Ventas del día": "Sales of the day",
"Gastos del día": "Expenses of the day",
"Efectivo que debería haber": "Cash there should be",
"Cuadra exacto": "Balances exactly",
"Sobra": "Over",
"Falta": "Short",
"Aún no hay cierres guardados.": "No closings saved yet.",
"Cierre guardado.": "Closing saved.",
"¿Eliminar este cierre de caja?": "Delete this cash closing?",
"Revisa los datos: un día que no sea futuro y montos de 0 o más.": "Check the data: a day that is not in the future and amounts of 0 or more.",
"Proveedores": "Suppliers",
"Anota lo que compras a crédito y lo que vas pagando. El saldo te dice cuánto debes a cada proveedor.": "Record what you buy on credit and what you pay. The balance tells you how much you owe each supplier.",
"Nombre del proveedor": "Supplier name",
"Teléfono (opcional)": "Phone (optional)",
"Agregar proveedor": "Add supplier",
"Aún no tienes proveedores.": "You have no suppliers yet.",
"Proveedor agregado.": "Supplier added.",
"Movimiento anotado.": "Entry recorded.",
"Compré a crédito": "Bought on credit",
"Le pagué": "Paid them",
"Anotar": "Record",
"Monto": "Amount",
"Al día": "Up to date",
"Quitar": "Remove",
"¿Quitar este movimiento?": "Remove this entry?",
"Eliminar proveedor": "Delete supplier",
"Escribe un monto mayor que cero y una moneda de 3 letras (ej.: PEN).": "Enter an amount greater than zero and a 3-letter currency (e.g. USD).",
"Escribe el nombre (máximo 80 letras) y un teléfono válido o déjalo vacío.": "Enter the name (up to 80 characters) and a valid phone, or leave it empty.",
"No se pudo cargar todo. Revisa tu conexión e inténtalo de nuevo.": "Could not load everything. Check your connection and try again.",
"Meta de ganancia del mes": "Monthly profit goal",
"Guardar meta": "Save goal",
"Meta de ganancia": "Profit goal",
"Escribe cuánto quieres ganar este mes.": "Enter how much you want to earn this month.",
"Productos que no se venden": "Products that are not selling",
"Con stock y sin ventas en los últimos 30 días.": "In stock with no sales in the last 30 days.",
"Todo se mueve: no hay productos parados.": "Everything is moving: no idle products.",
"Estándar": "Standard",
"US$ 9 al mes": "US$ 9 per month",
"US$ 15 al mes": "US$ 15 per month",
"Hasta 300 productos y 10 gastos fijos.": "Up to 300 products and 10 recurring expenses.",
"Productos y gastos fijos sin límite.": "Unlimited products and recurring expenses.",
"Elegir Premium": "Choose Premium",
"Ya tienes este plan.": "You already have this plan.",
"Mejorar a Premium": "Upgrade to Premium",
"Ya tienes una suscripción. Cambia a Premium desde «Gestionar suscripción».": "You already have a subscription. Switch to Premium from “Manage subscription”.",

        // Portada y cabecera
        "Eliminar mi cuenta": "Delete my account",
        "14 días de prueba, sin tarjeta.": "14-day trial, no card needed.",
        "14 días gratis, sin tarjeta. Cancela cuando quieras.": "14 days free, no card needed. Cancel anytime.",
        "9 USD": "9 USD",
        "Anota cada movimiento en segundos y ve tu ganancia al instante.": "Log every sale or expense in seconds and see your profit instantly.",
        "Anota ventas y gastos, controla tu almacén y mira lo que de verdad te queda. En tu moneda, desde cualquier dispositivo. 14 días gratis, sin tarjeta.": "Log sales and expenses, control your warehouse and see what you really keep. In your currency, on any device. 14 days free, no card needed.",
        "Después": "After",
        "Entra": "In",
        "Sale": "Out",
        "Hoy": "Today",
        "Entradas, salidas y aviso cuando queda poco.": "Stock in, stock out and an alert when it runs low.",
        "Entró S/ 5 100 · Salió S/ 1 650": "In S/ 5 100 · Out S/ 1 650",
        "Exporta": "Export",
        "Finanzas y almacén completos. Cancela cuando quieras y conserva el acceso hasta el final del periodo pagado. Exporta o borra tus datos en cualquier momento.": "Full finances and warehouse. Cancel anytime and keep access until the end of the paid period. Export or delete your data whenever you want.",
        "Ingresos y gastos por día, semana o mes.": "Income and expenses by day, week or month.",
        "Lo que entra hoy en ventas": "What comes in today from sales",
        "Lo que sale hoy en gastos": "What goes out today in expenses",
        "Lo que incluye": "What's included",
        "Mensual": "Monthly",
        "Monedas": "Currencies",
        "Pagos": "Payments",
        "Panel con gráfico": "Dashboard with chart",
        "Paso de 3": "Step of 3",
        "Planes": "Plans",
        "Preguntas frecuentes": "Frequently asked questions",
        "Primero, crea tu cuenta.": "First, create your account.",
        "Luego, registra tu día.": "Then, log your day.",
        "Al final, mira tu ganancia.": "Finally, see your profit.",
        "Prueba": "Trial",
        "Prueba con tu día": "Try it with your day",
        "Quedan 3": "3 left",
        "Sabe cuánto ganas hoy.": "Know what you earn today.",
        "Soles, dólares, euros y más.": "Soles, dollars, euros and more.",
        "Te queda": "You keep",
        "Te falta": "You're short",
        "Tela": "Fabric",
        "Tu ganancia del mes": "Your profit this month",
        "Tu ganancia real, al día.": "Your real profit, every day.",
        "Tus datos, cuando los quieras.": "Your data, whenever you want it.",
        "Una copia completa en un archivo, o borrado definitivo. Tú decides.": "A full copy in one file, or permanent deletion. You decide.",
        "Venta falda": "Skirt sale",
        "Venta medias": "Socks sale",
        "Ventas y gastos": "Sales and expenses",
        "al mes": "per month",
        "tu@correo.com": "you@email.com",
        "Usa todo sin tarjeta. Al terminar puedes seguir viendo y descargando tus datos; para seguir registrando te suscribes.": "Use everything with no card. When it ends you can still view and download your data; to keep logging you subscribe.",
        "14 días": "14 days", "Gratis": "Free", "para siempre": "forever", "Plan Gratis": "Free plan", "para siempre: hasta 100 movimientos al mes, 30 productos y 2 gastos fijos.": "forever: up to 100 entries a month, 30 products and 2 recurring expenses.", "14 días con todo, sin tarjeta. Al terminar sigues gratis con 100 movimientos al mes, 30 productos y 2 gastos fijos. Suscríbete solo si necesitas más.": "14 days with everything, no card. After that you stay free with 100 entries a month, 30 products and 2 recurring expenses. Subscribe only if you need more.", "Pasas solo al plan Gratis: sigues registrando hasta 100 movimientos al mes, 30 productos y 2 gastos fijos. Si necesitas más, te suscribes.": "You move to the Free plan automatically: you keep recording up to 100 entries a month, 30 products and 2 recurring expenses. If you need more, you subscribe.", "Estás en el plan Gratis: hasta 100 movimientos al mes, 30 productos y 2 gastos fijos.": "You are on the Free plan: up to 100 entries a month, 30 products and 2 recurring expenses.", "Llegaste a los 100 movimientos de este mes del plan Gratis. Suscríbete para seguir registrando sin límite.": "You reached this month's 100 entries on the Free plan. Subscribe to keep recording without limits.", "Llegaste al límite de 30 productos (cada talla o color cuenta) de tu plan. Suscríbete para agregar más.": "You reached your plan's limit of 30 products (each size or color counts). Subscribe to add more.", "Llegaste al límite de 2 gastos fijos de tu plan. Pasa a un plan superior para agregar más.": "You reached your plan's limit of 2 recurring expenses. Upgrade to add more.",
        "Control inteligente de tu negocio": "Smart control of your business",
        "Programa para PC · US$ 135": "PC program · US$ 135",
        "Para Windows y Mac. Pagas una sola vez y es tuyo para siempre. Tus datos se guardan en tu computadora y funciona sin internet; solo necesitas conexión una vez para activarlo.": "For Windows and Mac. Pay once and it is yours for good. Your data stays on your computer and it works offline; you only need a connection once to activate it.",
        "Comprar el programa para PC": "Buy the PC program",
        "Si Windows muestra «Windows protegió su PC»:": "If Windows shows “Windows protected your PC”:",
        " pulsa «Más información» y luego «Ejecutar de todas formas». Es normal en programas nuevos y no afecta tu PC.": " click “More info” and then “Run anyway”. This is normal for new programs and does not affect your PC.",
        "Importante:": "Important:",
        " tus datos se guardan solo en tu PC, no en internet; haz copias de seguridad desde el programa. Al pagar recibes los instaladores y, por correo, tu código único para activarlo para siempre (ya no hace falta pedirlo). Dudas: ": " your data is stored only on your PC, not online; make backups from the program. When you pay you get the installers and, by email, your unique code to activate it forever (no need to request it). Questions: ",
        "Instalar": "Install", "Úsala como una app.": "Use it like an app.",
        "Funciona en iPhone, iPad, Mac, Android y computadora. No hay nada que descargar de una tienda: la agregas desde tu navegador.": "Works on iPhone, iPad, Mac, Android and computers. Nothing to download from a store: you add it from your browser.",
        "iPhone y iPad": "iPhone and iPad", "Mac": "Mac", "Android": "Android", "Windows": "Windows", "Windows y otras computadoras": "Windows and other computers",
        "Abre GananciaPro en Safari. Toca el botón Compartir y elige «Agregar a inicio». Listo: queda con su icono, como cualquier app.": "Open GananciaPro in Safari. Tap the Share button and choose “Add to Home Screen”. Done: it gets its own icon, like any app.",
        "Abre GananciaPro en Safari. En el menú Archivo elige «Agregar al Dock». Si usas Chrome, abre el menú de tres puntos y elige «Instalar GananciaPro».": "Open GananciaPro in Safari. In the File menu choose “Add to Dock”. If you use Chrome, open the three-dot menu and choose “Install GananciaPro”.",
        "Abre GananciaPro en Chrome. Toca el menú de tres puntos y elige «Instalar app» o «Agregar a la pantalla de inicio».": "Open GananciaPro in Chrome. Tap the three-dot menu and choose “Install app” or “Add to Home screen”.",
        "Abre GananciaPro en Chrome o Edge. A la derecha de la barra de direcciones aparece el icono «Instalar»: púlsalo y confirma.": "Open GananciaPro in Chrome or Edge. The “Install” icon appears at the right of the address bar: click it and confirm.",
        "Qué incluye": "What's included", "Cómo funciona": "How it works", "Precio": "Pricing", "Preguntas": "FAQ",
        "Iniciar sesión": "Log in", "Cerrar sesión": "Log out",
        "TU NEGOCIO, BAJO CONTROL": "YOUR BUSINESS, UNDER CONTROL",
        "+ Agregar talla": "+ Add size", "+ Agregar otro producto": "+ Add another product",
        "Mira tu ganancia": "See your profit",
        ", sin tarjeta.": ", no card required.",
        "Controla tus productos y su stock.": "Control your products and their stock.",
        "Organiza tus números y toma mejores decisiones para tu negocio.": "Organize your numbers and make better decisions for your business.",
        "Tus ingresos, gastos y almacén,": "Your income, expenses and warehouse,",
        "en un solo lugar.": "in one place.",
        "Registra cada venta y cada gasto, controla tu inventario y mira tu ganancia real. En tu moneda, desde cualquier dispositivo.": "Record every sale and expense, control your inventory and see your real profit. In your currency, from any device.",
        "Empezar gratis": "Start free", "Ver cómo funciona": "See how it works",
        "Prueba gratis 14 días · Sin tarjeta": "14-day free trial · No card needed",
        "Todo lo que tu negocio necesita.": "Everything your business needs.",
        "Finanzas claras": "Clear finances",
        "Anota ingresos y gastos en segundos y ve tu ganancia al instante. Filtra, busca y exporta a CSV cuando quieras.": "Log income and expenses in seconds and see your profit instantly. Filter, search and export to CSV whenever you want.",
        "Almacén con control": "Controlled warehouse",
        "Productos con categoría automática, entradas y salidas, y cuánto te queda. Cada venta se suma sola a tus finanzas.": "Products with automatic categories, stock in and out, and how much is left. Every sale is added to your finances automatically.",
        "Cada producto se maneja por tallas.": "Each product is managed by size.",
        "cada producto se maneja por tallas.": "each product is managed by size.",
        "Trabaja en soles, dólares, euros y más. Cada cliente elige la moneda de su negocio.": "Work in soles, dollars, euros and more. Each customer picks their business currency.",
        "Tus ingresos y gastos quedan guardados en tu cuenta, privados y disponibles en cualquier dispositivo.": "Your income and expenses are saved in your account, private and available on any device.",
        "Empieza en tres pasos.": "Get started in three steps.",
        "Crea tu cuenta": "Create your account",
        "Con tu correo o con Google. Tus 14 días de prueba empiezan solos.": "With your email or Google. Your 14-day trial starts automatically.",
        "Registra tu día": "Log your day",
        "Anota ventas y gastos, y mueve tu almacén con entradas y salidas.": "Record sales and expenses, and move your stock in and out.",
        "Resumen claro de lo que entra, lo que sale y lo que te queda.": "A clear summary of what comes in, what goes out and what's left.",
        "Un precio simple.": "One simple price.",
        "Pro": "Pro",
        "9 USD al mes": "9 USD per month", "USD 9 al mes": "USD 9 per month",
        "con todo incluido: finanzas, almacén, multimoneda y respaldos.": "everything included: finances, warehouse, multi-currency and backups.",
        "Finanzas y almacén incluidos": "Finance and warehouse included",
        "14 días de prueba gratis": "14-day free trial",
        "14 días de prueba gratis, sin tarjeta": "14-day free trial, no card required",
        "Cancela cuando quieras": "Cancel anytime",
        "Después, suscripción mensual": "Then, monthly subscription",
        "Tus datos son tuyos.": "Your data is yours.",
        "Exporta o borra tus datos en cualquier momento": "Export or delete your data at any time",
        "Cada cuenta ve solo su información. Puedes descargarla o eliminarla cuando quieras desde tu panel. Consulta la": "Each account only sees its own information. You can download or delete it whenever you want from your dashboard. See the",
        "política de privacidad": "privacy policy",
        "Preguntas frecuentes.": "Frequently asked questions.",
        "¿Necesito tarjeta para probar?": "Do I need a card to try it?",
        "No. Creas tu cuenta y tienes 14 días para usar todo.": "No. You create your account and have 14 days to use everything.",
        "¿Qué pasa cuando termina la prueba?": "What happens when the trial ends?",
        "Puedes seguir viendo y descargando tus datos. Para seguir registrando necesitas suscribirte.": "You can keep viewing and downloading your data. To keep recording you need to subscribe.",
        "¿Puedo cancelar?": "Can I cancel?",
        "Sí, cuando quieras desde tu cuenta. Conservas el acceso hasta el final del periodo pagado.": "Yes, anytime from your account. You keep access until the end of the paid period.",
        "¿Puedo usar otra moneda que no sea el sol?": "Can I use a currency other than the sol?",
        "Sí. Cada operación se guarda con la moneda que elijas.": "Yes. Each operation is saved in the currency you choose.",
        "¿Dónde se pagan las suscripciones?": "Where are subscriptions paid?",
        "Con Polar, un procesador de pagos seguro. GananciaPro no guarda los datos de tu tarjeta.": "With Polar, a secure payment processor. GananciaPro does not store your card details.",
        "Privacidad": "Privacy", "Términos": "Terms", "Planes de GananciaPro": "GananciaPro plans",
        "© 2026 GananciaPro ·": "© 2026 GananciaPro ·",
        // Acceso
        "Accede a tu cuenta": "Access your account", "Bienvenido a GananciaPro": "Welcome to GananciaPro",
        "Entrar": "Log in", "Crear cuenta": "Create account", "Crea tu cuenta.": "Create your account.",
        "Correo electrónico": "Email", "Contraseña": "Password", "Repite la contraseña": "Repeat password",
        "Mínimo 10 caracteres, con letras y números.": "At least 10 characters, with letters and numbers.",
        "¿Olvidaste tu contraseña?": "Forgot your password?",
        "Continuar con Google": "Continue with Google", "o con tu correo": "or with your email",
        "Correo de tu cuenta": "Your account email", "Enviar enlace": "Send link",
        "Nueva contraseña": "New password", "Repite la nueva contraseña": "Repeat the new password", "Guardar contraseña": "Save password",
        "Recuperar contraseña": "Reset password", "Crea tu nueva contraseña": "Create your new password",
        "He leído y acepto la": "I have read and accept the", "Política de privacidad": "Privacy Policy",
        "y los": "and the", "Términos de uso": "Terms of Use",
        ", y confirmo que soy mayor de edad.": ", and I confirm I am of legal age.",
        "Antes de continuar": "Before continuing",
        "Si es tu primera vez, te pediremos aceptar la Política de privacidad y los Términos de uso.": "If this is your first time, we will ask you to accept the Privacy Policy and the Terms of Use.",
        "Aceptar y continuar": "Accept and continue", "Ahora no": "Not now", "Volver": "Back",
        "Tu cuenta (": "Your account (", ") aún no tiene registrada la aceptación de nuestras políticas.": ") has not yet accepted our policies.",
        "Cargando…": "Loading…", "Abriendo Google…": "Opening Google…", "Creando tu cuenta…": "Creating your account…",
        "Tu cuenta y tus datos": "Your account and data",
        "Puedes descargar una copia de tus datos o eliminar tu cuenta de forma definitiva. Más información en la": "You can download a copy of your data or permanently delete your account. More information in the",
        "Descargar mis datos": "Download my data", "Restaurar desde mi respaldo": "Restore from my backup", "Tu plan Básico no incluye el almacén. Cambia al plan Estándar para usarlo.": "Your Basic plan does not include the warehouse. Switch to the Standard plan to use it.", "Escanear con cámara": "Scan with camera", "Escanear código": "Scan code", "Pidiendo permiso de cámara…": "Asking for camera permission…", "Apunta al código de barras o QR.": "Point at the barcode or QR code.", "No diste permiso a la cámara. Actívalo en el candado de la barra de direcciones y vuelve a intentar.": "Camera permission was denied. Enable it from the padlock in the address bar and try again.", "No se pudo usar la cámara en este dispositivo. Escribe el código a mano.": "The camera could not be used on this device. Type the code by hand.", "Gráficos y resúmenes": "Charts and summaries", "Reporte del mes": "Monthly report", "Guardar reporte en PDF": "Save report as PDF", "Elige un mes válido.": "Choose a valid month.", "No hay operaciones en ese mes.": "There are no operations in that month.", "En la ventana de impresión elige «Guardar como PDF».": "In the print window choose “Save as PDF”.", "Gastos fijos": "Recurring expenses", "Gastos que se repiten cada mes, como el alquiler o el internet. Se registran solos desde el día que elijas, una vez al mes, cuando abres la app. Los meses que ya pasaron no se rellenan.": "Expenses that repeat every month, like rent or internet. They are recorded automatically from the day you choose, once a month, when you open the app. Past months are not filled in.", "Ej.: Alquiler del local": "E.g.: Shop rent", "Día del mes (1 a 28)": "Day of the month (1 to 28)", "Agregar gasto fijo": "Add recurring expense", "Aún no tienes gastos fijos.": "You have no recurring expenses yet.", "Pausar": "Pause", "Activar": "Resume", "En pausa": "Paused", "Gasto fijo guardado. Se registrará solo desde el mes que viene.": "Recurring expense saved. It will be recorded automatically from next month.", "Gasto fijo guardado. Se registrará solo ese día.": "Recurring expense saved. It will be recorded automatically on that day.", "Revisa los datos: descripción, importe positivo, moneda y un día del 1 al 28.": "Check the data: description, positive amount, currency and a day from 1 to 28.", "Instalar en tu celular": "Install on your phone", "Para instalarla en tu iPhone: toca Compartir y luego «Agregar a inicio».": "To install it on your iPhone: tap Share, then “Add to Home Screen”.", "Costo por unidad (opcional)": "Cost per unit (optional)", "Lo que te costó cada unidad, en la moneda de tus ventas. Sirve para calcular tu ganancia en el Panel.": "What each unit cost you, in the currency of your sales. Used to work out your profit on the Dashboard.", "Ganancia del almacén": "Inventory profit", "Productos más vendidos": "Best-selling products", "Costo de lo vendido": "Cost of goods sold", "Sin ventas del almacén este mes.": "No inventory sales this month.", "Empieza en tres pasos.": "Start in three steps.", "Registra tu primera venta o gasto.": "Record your first sale or expense.", "Agrega tus productos en Almacén.": "Add your products in Inventory.", "Mira cuánto ganas en el Panel.": "See how much you earn on the Dashboard.", "Editar": "Edit", "Guardar cambios": "Save changes", "Cancelar edición": "Cancel edit", "Operación actualizada correctamente.": "Operation updated.", "Editando una operación. Cambia lo que necesites y guarda.": "Editing an operation. Change what you need and save.", "Finanzas y almacén en una sola cuenta.": "Finances and inventory in one account.", "No se pudo verificar que eres una persona. Recarga la página e inténtalo de nuevo.": "Could not verify you are human. Reload the page and try again.", "No se pudo cargar la verificación anti-bots. Recarga la página e inténtalo de nuevo.": "Could not load the anti-bot check. Reload the page and try again.", "Categoría (opcional)": "Category (optional)", "Gastos por categoría": "Expenses by category", "Sin categoría": "No category", "Ej.: Alquiler, Transporte": "E.g.: Rent, Transport", "Escribe una categoría al registrar un gasto para verlo aquí.": "Add a category when you record an expense to see it here.", "Eliminar mi cuenta y mis datos": "Delete my account and data",
        "Gestionar suscripción": "Manage subscription", "Suscribirme (próximamente)": "Subscribe (coming soon)", "Suscribirme": "Subscribe",
        "Si no te suscribes,": "If you don't subscribe,", "tus datos siguen siendo tuyos": "your data is still yours",
        ": puedes verlos, descargarlos o eliminar tu cuenta cuando quieras.": ": you can view them, download them or delete your account whenever you want.",
        "Datos de este navegador": "Data in this browser", "Subir a mi cuenta": "Upload to my account",
        // Navegación y comunes
        "Finanzas": "Finance", "Almacén": "Warehouse", "Panel": "Dashboard",
        "Cancelar": "Cancel", "Cerrar": "Close", "Guardar": "Save", "Editar": "Edit", "Eliminar": "Delete",
        "Desactivar": "Deactivate", "Reactivar": "Reactivate", "Registrar": "Record", "Buscar": "Search", "Estado": "Status",
        "Todas": "All", "Todos": "All", "Activos": "Active", "Inactivos": "Inactive", "Limpiar filtros": "Clear filters",
        "Historial": "History", "Mover stock": "Move stock", "Fecha": "Date", "Tipo": "Type", "Nota (opcional)": "Note (optional)",
        "Cantidad": "Quantity", "Importe": "Amount", "Moneda": "Currency", "Tu moneda": "Your currency", "Mes": "Month",
        "Desde": "From", "Hasta": "To", "Descripción": "Description", "Producto": "Product", "Nombre": "Name",
        "Talla": "Size", "Color": "Color", "Categoría": "Category", "Sin categoría": "No category",
        "Código (opcional)": "Code (optional)",        // Finanzas
        "Registra los ingresos y gastos de tu negocio.": "Record your business income and expenses.",
        "Registrar operación": "Record operation", "Tipo de operación": "Operation type",
        "Ingreso": "Income", "Gasto": "Expense", "Ingresos": "Income", "Gastos": "Expenses",
        "Fecha de operación": "Operation date", "Descripción...": "Description...", "Ej.: Venta de productos": "E.g.: Product sales",
        "Resumen financiero": "Financial summary", "Ganancia": "Profit", "Ganancia neta": "Net profit", "Ingresos menos gastos": "Income minus expenses",
        "Ingresos registrados": "Income recorded", "Gastos registrados": "Expenses recorded", "Operaciones": "Operations",
        "Historial de operaciones": "Operations history", "Filtrar historial": "Filter history",
        "Todavía no hay operaciones registradas.": "No operations recorded yet.",
        "Ninguna operación coincide con los filtros.": "No operations match the filters.",
        "Corrige el rango de fechas para ver resultados.": "Fix the date range to see results.",
        "Revisa las fechas: «Desde» es posterior a «Hasta».": "Check the dates: “From” is later than “To”.",
        "Exportar respaldo CSV": "Export CSV backup", "Recuperar respaldo CSV": "Restore CSV backup",
        "Importar y reemplazar operaciones": "Import and replace operations",
        "Selecciona un respaldo exportado por GananciaPro.": "Select a backup exported by GananciaPro.",
        "Operación eliminada correctamente.": "Operation deleted successfully.",
        "Operación registrada correctamente.": "Operation recorded successfully.",
        "Revisa los datos: tipo, descripción, importe positivo, moneda y fecha válida son obligatorios.": "Check the data: type, description, positive amount, currency and a valid date are required.",
        "Selecciona primero un archivo CSV.": "Select a CSV file first.", "Selecciona un archivo con extensión .csv.": "Select a file with a .csv extension.",
        "El archivo supera 1 MB. Divide el respaldo en partes más pequeñas.": "The file is over 1 MB. Split the backup into smaller parts.",
        "El archivo CSV está vacío.": "The CSV file is empty.", "El CSV contiene comillas sin cerrar.": "The CSV contains unclosed quotes.",
        "Los encabezados no coinciden con un respaldo CSV de GananciaPro.": "The headers don't match a GananciaPro CSV backup.",
        "Importación cancelada. Tus operaciones actuales no cambiaron.": "Import cancelled. Your current operations were not changed.",
        "No se pudo importar el archivo.": "The file could not be imported.",
        "IMPORTANTE: esta acción reemplazará todas las operaciones actuales.": "IMPORTANT: this will replace all current operations.",
        "¿Deseas continuar?": "Do you want to continue?",
        "Los datos guardados no tienen el formato esperado.": "The saved data does not have the expected format.",
        "Se cargó el respaldo, pero no se pudieron quitar las operaciones anteriores. Revisa el historial por posibles duplicados.": "The backup was loaded, but the previous operations could not be removed. Check the history for possible duplicates.",
        // Almacén
        "Nuevo producto": "New product", "Editar producto": "Edit product", "Resumen del almacén": "Warehouse summary",
        "Productos activos": "Active products", "Unidades en stock": "Units in stock", "Poco stock": "Low stock", "Agotados": "Out of stock", "Agotado": "Out of stock",
        "Filtrar productos": "Filter products", "Nombre, talla, color o código": "Name, size, color or code",
        "en stock": "in stock", "en total": "total", "quedan pocas": "running low",
        "Aún no tienes productos. Crea el primero con «Nuevo producto».": "You don't have any products yet. Create the first one with “New product”.",
        "Ningún producto coincide con los filtros.": "No products match the filters.",
        "Cargando almacén…": "Loading warehouse…", "Elige un producto": "Choose a product",
        "Tu prueba terminó o tu suscripción no está activa. Puedes ver y descargar tus datos.": "Your trial ended or your subscription is not active. You can view and download your data.",
        "Foto de referencia (opcional)": "Reference photo (optional)", "Quitar foto": "Remove photo",
        "JPG, PNG o WEBP. Se reduce sola y se quitan los datos ocultos de la foto (como la ubicación).": "JPG, PNG or WEBP. It is resized automatically and hidden photo data (such as location) is removed.",
        "Vista previa de la foto": "Photo preview", "Foto del producto": "Product photo",
        "Tallas y cantidades": "Sizes and quantities", "Tallas 2 a 16": "Sizes 2 to 16", "S · M · L · XL": "S · M · L · XL", "XS a XXXL": "XS to XXXL",
        "Talla única": "One size", "Bebé / infantil": "Baby / kids", "Sistema de tallas de calzado": "Footwear size system",
        "Cada talla se guarda como una variante de este producto y se despliega en la lista. El color es el mismo para todas.": "Each size is saved as a variant of this product and expands in the list. The color is the same for all.",
        "Toca una categoría o escribe una nueva: si no existe, se crea sola. En": "Tap a category or type a new one: if it doesn't exist, it is created automatically. In",
        "Cantidad inicial (stock)": "Initial quantity (stock)", "Cuántas unidades tienes ahora. Se registra como una entrada.": "How many units you have now. It is recorded as an entry.",
        "Ej.: Ropa": "E.g.: Clothing", "Elegir categoría": "Choose category",
        "Historial de movimientos": "Movement history", "Filtrar movimientos": "Filter movements", "Tipo de movimiento": "Movement type",
        "Entrada (suma stock)": "Entry (adds stock)", "Pérdida (resta)": "Loss (subtracts)", "Daño (resta)": "Damage (subtracts)",
        "Uso interno (resta)": "Internal use (subtracts)", "Ajuste + (suma)": "Adjustment + (adds)", "Ajuste − (resta)": "Adjustment − (subtracts)",
        "Venta (resta y suma a Finanzas)": "Sale (subtracts and adds to Finance)",
        "Entradas": "Entries", "Pérdidas": "Losses", "Daños": "Damages", "Uso interno": "Internal use", "Ajustes +": "Adjustments +", "Ajustes −": "Adjustments −", "Ventas": "Sales",
        "Cada entrada y salida queda registrada, con el stock antes y después.": "Every entry and exit is recorded, with the stock before and after.",
        "Todavía no hay movimientos con estos filtros.": "No movements with these filters yet.",
        "Registrar venta": "Record sale", "Importe total de la venta": "Total sale amount",
        "El importe se registra como un ingreso en Finanzas y el stock se descuenta a la vez.": "The amount is recorded as income in Finance and the stock is deducted at the same time.",
        "Continuar con la venta": "Continue with the sale", "Venta de almacén": "Warehouse sale",
        "Ver más": "See more", "Ver más movimientos": "See more movements", "Ver movimientos": "View movements",
        "Producto actualizado.": "Product updated.", "Producto reactivado.": "Product reactivated.", "Producto desactivado.": "Product deactivated.", "Producto eliminado.": "Product deleted.",
        "El nombre es obligatorio.": "The name is required.", "Agrega al menos una talla.": "Add at least one size.", "Hay una cantidad sin talla.": "There is a quantity without a size.",
        "La cantidad inicial debe ser un número entero, de 0 a 1,000,000.": "The initial quantity must be a whole number from 0 to 1,000,000.",
        "Indica una cantidad entera mayor que cero.": "Enter a whole quantity greater than zero.",
        "Cada cantidad debe ser un número entero mayor que cero.": "Each quantity must be a whole number greater than zero.",
        "Elige un producto en cada línea.": "Choose a product on each line.",
        "Elegiste el mismo producto dos veces. Suma las cantidades en una sola línea.": "You chose the same product twice. Add the quantities on a single line.",
        "Escribe el importe total de la venta (mayor que cero).": "Enter the total sale amount (greater than zero).",
        "La fecha es obligatoria.": "The date is required.",
        "No hay productos con stock para vender. Registra una entrada primero.": "There are no products in stock to sell. Record an entry first.",
        "Venta registrada. El stock se descontó y el ingreso ya está en Finanzas.": "Sale recorded. The stock was deducted and the income is now in Finance.",
        "No se pudo preparar la foto.": "The photo could not be prepared.", "La foto debe ser JPG, PNG o WEBP.": "The photo must be JPG, PNG or WEBP.",
        "La foto es muy pesada (máximo 15 MB).": "The photo is too large (maximum 15 MB).", "No se pudo leer esa imagen. Prueba con otra foto.": "That image could not be read. Try another photo.",
        "Stock inicial": "Initial stock", "Cantidad de esta talla": "Quantity for this size", "Quitar": "Remove",
        "Si solo quieres ocultarlo, usa «Desactivar».": "If you only want to hide it, use “Deactivate”.",
        // Panel
        "Cómo va tu negocio en el mes elegido.": "How your business is doing in the chosen month.",
        "Ingresos y gastos por día": "Income and expenses by day", "Ingresos y gastos por semana": "Income and expenses by week", "Ingresos y gastos por mes": "Income and expenses by month", "Gráfico de ingresos y gastos por día": "Chart of income and expenses by day",
        "Pasa el cursor por el gráfico para ver cada día.": "Hover over the chart to see each day.",
        "Mayores gastos": "Top expenses", "Mayores ingresos": "Top income", "Stock bajo en el almacén": "Low stock in the warehouse",
        "Sin datos este mes.": "No data this month.", "Sin descripción": "No description",
        "Sin mes anterior para comparar": "No previous month to compare",
        "Todo en orden: ningún producto con 5 unidades o menos.": "All good: no product with 5 units or fewer.",
        "Aún no hay operaciones. Registra la primera en Finanzas.": "No operations yet. Record the first one in Finance.",
        "No se pudo cargar el panel. Revisa tu conexión e inténtalo de nuevo.": "The dashboard could not be loaded. Check your connection and try again.",
        "Por día": "By day", "Acumulado": "Cumulative", "7 días": "7 days", "3 meses": "3 months", "Año": "Year", "Periodo": "Period", "Vista": "View",
        "Ganancia acumulada": "Cumulative profit", "Gráfico de la ganancia acumulada": "Cumulative profit chart",
        "Ver tabla": "View table",
        "Unidades": "Units", "Margen": "Margin", "Resumen": "Summary",
        // Cuenta / suscripción / errores
        "Puedes ver y descargar tus datos, pero no registrar nada nuevo hasta que te suscribas.": "You can view and download your data, but not record anything new until you subscribe.",
        "Tu prueba terminó.": "Your trial has ended.", "Tu suscripción terminó.": "Your subscription has ended.",
        "Abriendo pago…": "Opening payment…",
        "No se pudo abrir el pago. Inténtalo de nuevo en unos minutos.": "The payment could not be opened. Try again in a few minutes.",
        "No se pudo abrir el portal. Inténtalo de nuevo en unos minutos.": "The portal could not be opened. Try again in a few minutes.",
        "Pago recibido. Estamos activando tu suscripción…": "Payment received. We are activating your subscription…",
        "¡Suscripción activa! Gracias por confiar en GananciaPro.": "Subscription active! Thank you for trusting GananciaPro.",
        "Recibimos tu pago, pero la activación está tardando. Recarga la página en un minuto; si sigue igual, escríbenos.": "We received your payment, but activation is taking a while. Reload the page in a minute; if it persists, contact us.",
        "El precio mensual se anunciará al activar los pagos.": "The monthly price will be announced when payments are enabled.",
        "US$ 9 al mes. Cancela cuando quieras.": "US$ 9 per month. Cancel anytime.",
        "Marca la casilla para continuar.": "Tick the box to continue.",
        "Debes aceptar la Política de privacidad y los Términos de uso.": "You must accept the Privacy Policy and the Terms of Use.",
        "La contraseña debe combinar letras y números.": "The password must combine letters and numbers.", "Las contraseñas no coinciden.": "The passwords do not match.",
        "Listo. Te enviamos un correo para confirmar tu cuenta.": "Done. We sent you an email to confirm your account.",
        "Revisa tu bandeja (y la carpeta de spam) y luego inicia sesión.": "Check your inbox (and the spam folder) and then log in.",
        "Si el correo está registrado, recibirás un enlace para crear una nueva contraseña.": "If the email is registered, you will receive a link to create a new password.",
        "¿Quieres subirlas a tu cuenta? Los datos de este navegador no se borran.": "Do you want to upload them to your account? The data in this browser is not deleted.",
        "Esto elimina tu cuenta y TODOS tus datos (operaciones, almacén y fotos) de forma permanente.": "This deletes your account and ALL your data (operations, warehouse and photos) permanently.",
        "No se puede deshacer.": "This cannot be undone.",
        "Tienes una suscripción activa. Cancélala primero en «Gestionar suscripción» y luego elimina tu cuenta.": "You have an active subscription. Cancel it first in “Manage subscription” and then delete your account.",
        "Si quieres conservar una copia, cancela y usa «Descargar mis datos» primero.": "If you want to keep a copy, cancel and use “Download my data” first.",
        "Para confirmar, escribe ELIMINAR:": "To confirm, type DELETE:",
        "Tu cuenta y tus datos fueron eliminados.": "Your account and data were deleted.",
        "No se pudo cargar el sistema de cuentas. Recarga la página.": "The account system could not be loaded. Reload the page.",
        "Ya existe un registro igual (mismo nombre, talla y color, o el mismo código).": "An identical record already exists (same name, size and color, or the same code).",
        "Algún dato no cumple los límites permitidos. Revísalo.": "Some data does not meet the allowed limits. Check it.",
        "El almacén aún no está activado en tu base de datos.": "The warehouse is not yet enabled in your database.",
        "Tu prueba terminó o tu suscripción no está activa. Suscríbete para seguir registrando.": "Your trial ended or your subscription is not active. Subscribe to keep recording.",
        "No tienes permiso para realizar esta acción.": "You don't have permission to do this.",
        "Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.": "You must confirm your email before logging in. Check your inbox.",
        "Correo o contraseña incorrectos.": "Incorrect email or password.",
        "Se alcanzó el límite de correos por ahora. Inténtalo más tarde.": "The email limit has been reached for now. Try again later.",
        "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.": "Too many attempts. Wait a few minutes and try again.",
        "La contraseña es demasiado débil. Usa al menos 10 caracteres con letras y números.": "The password is too weak. Use at least 10 characters with letters and numbers.",
        "No se pudo verificar que eres una persona. Inténtalo de nuevo.": "We could not verify you are a person. Try again.",
        "No hay conexión con el servidor. Revisa tu internet.": "No connection to the server. Check your internet.",
        "Tu sesión venció. Inicia sesión de nuevo.": "Your session expired. Log in again.", "Tu sesión terminó. Vuelve a entrar.": "Your session ended. Log in again.",
        "Ocurrió un error. Inténtalo de nuevo.": "An error occurred. Try again.",
        "Entrar con Google solo funciona desde la página publicada, no desde un archivo local.": "Google login only works from the published page, not from a local file.",
        "No se pudo abrir el pago. Inténtalo de nuevo.": "The payment could not be opened. Try again.", "No se pudo abrir el portal. Inténtalo de nuevo.": "The portal could not be opened. Try again.",
        "No se encontró la operación o no tienes permiso para borrarla.": "The operation was not found or you don't have permission to delete it.",
        "No se pudo subir la foto. Revisa que el paso SQL de fotos esté instalado.": "The photo could not be uploaded. Check that the photos SQL step is installed.",
        "Este producto tiene ventas registradas y no se puede eliminar. Puedes desactivarlo.": "This product has recorded sales and cannot be deleted. You can deactivate it.",
        "Producto inexistente o sin acceso.": "Product does not exist or no access.",
        // Tema
        "Activar modo claro": "Switch to light mode", "Activar modo oscuro": "Switch to dark mode", "Modo claro": "Light mode", "Modo oscuro": "Dark mode",
        "Cambiar entre modo claro y oscuro": "Switch between light and dark mode",
        "Secciones": "Sections", "Secciones de la aplicación": "App sections",
        "El precio final, con los impuestos de tu país, se te muestra antes de pagar.": "The final price, including taxes for your country, is shown before you pay.",
        "Condiciones de la suscripción": "Subscription terms", "Libro de Reclamaciones": "Complaints Book",
        "Mostrando": "Showing"
    };

    /* ---------- Reglas con datos variables ---------- */
    const num = (s) => s;
    const R = [
        [/^Tu plan: (Gratis|Básico|Estándar|Premium) · (sin almacén|hasta \d+ productos?|productos sin límite) y (hasta \d+ gastos? fijos?|gastos fijos sin límite)\.$/, (m) => {
            const plan = { "Gratis": "Free", "Básico": "Basic", "Estándar": "Standard", "Premium": "Premium" }[m[1]];
            const alm = m[2] === "sin almacén" ? "no warehouse" : m[2] === "productos sin límite" ? "unlimited products" : m[2].replace(/^hasta (\d+) productos?$/, "up to $1 products");
            const fij = m[3] === "gastos fijos sin límite" ? "unlimited recurring expenses" : m[3].replace(/^hasta (\d+) gastos? fijos?$/, "up to $1 recurring expenses");
            return `Your plan: ${plan} · ${alm} and ${fij}.`;
        }],
        [/^([+-]?\d+(?:[.,]\d+)?)% frente al mes anterior$/, (m) => `${m[1]}% vs. previous month`],
        [/^Margen (.+)$/, (m) => `Margin ${m[1]}`],
        [/^A (\d+) productos? vendidos? le falta el costo\. Agrégalo en Almacén para una ganancia exacta\.$/, (m) => `${m[1]} sold product${m[1] === "1" ? " is" : "s are"} missing a cost. Add it in Inventory for an exact profit.`],
        [/^(\d+) variantes?(?: · (\d+) agotadas?)?$/, (m) => `${m[1]} variant${m[1] === "1" ? "" : "s"}` + (m[2] ? ` · ${m[2]} out of stock` : "")],
        [/^Mostrando (\d+) de (\d+) operaci(?:ón|ones)(?: \(filtradas de (\d+)\))?\.$/, (m) => `Showing ${m[1]} of ${m[2]} ${m[2] === "1" ? "entry" : "entries"}` + (m[3] ? ` (filtered from ${m[3]})` : "") + "."],
        [/^Mostrando (\d+) de (\d+) productos?\.$/, (m) => `Showing ${m[1]} of ${m[2]} products.`],
        [/^Mostrando (\d+) (?:movimientos?)( \(hay más\))?\.$/, (m) => `Showing ${m[1]} movement${m[1] === "1" ? "" : "s"}${m[2] ? " (more available)" : ""}.`],
        [/^Ver más \((\d+) restantes\)$/, (m) => `See more (${m[1]} remaining)`],
        [/^(\d+) operaci(?:ón|ones)$/, (m) => `${m[1]} operation${m[1] === "1" ? "" : "s"}`],
        [/^(Desactivar|Reactivar|Editar|Eliminar|Mover stock de|Ver movimientos de|Foto de|Ver foto de) (.+)$/, (m) => ({ "Desactivar": "Deactivate", "Reactivar": "Reactivate", "Editar": "Edit", "Eliminar": "Delete", "Mover stock de": "Move stock of", "Ver movimientos de": "View movements of", "Foto de": "Photo of", "Ver foto de": "View photo of" })[m[1]] + " " + m[2]],
        [/^Talla (.+)$/, (m) => `Size ${m[1] === "única" ? "one size" : m[1]}`],
        [/^Prueba gratis: te quedan (\d+) (día|días)\.$/, (m) => `Free trial: ${m[1]} day${m[1] === "1" ? "" : "s"} left.`],
        [/^Tu suscripción termina el (.+)\.$/, (m) => `Your subscription ends on ${m[1]}.`],
        [/^Tu prueba terminó\. (.+)$/, (m, tr) => "Your trial has ended. " + (tr(m[1]) || m[1])],
        [/^Tu suscripción terminó\. (.+)$/, (m, tr) => "Your subscription has ended. " + (tr(m[1]) || m[1])],
        [/^Solo hay (.+) de «(.+)»\.$/, (m) => `Only ${m[1]} of “${m[2]}” available.`],
        [/^Solo hay (.+) en stock\.$/, (m) => `Only ${m[1]} in stock.`],
        [/^La talla (.+) está repetida\.$/, (m) => `Size ${m[1]} is repeated.`],
        [/^La cantidad de la talla (.+) debe ser un entero de 0 a 1,000,000\.$/, (m) => `The quantity for size ${m[1]} must be a whole number from 0 to 1,000,000.`],
        [/^Se crearon (\d+) tallas? de «(.+)»\.(.*)$/, (m, tr) => `${m[1]} size${m[1] === "1" ? "" : "s"} of “${m[2]}” created.` + (m[3] ? " " + (tr(m[3].trim()) || m[3].trim()) : "")],
        [/^Producto creado(?: con (.+) en stock)?\.(.*)$/, (m, tr) => "Product created" + (m[1] ? ` with ${m[1]} in stock` : "") + "." + (m[2].trim() ? " " + (tr(m[2].trim()) || m[2].trim()) : "")],
        [/^Pero no se pudo registrar el stock inicial \((.*)\)\. Regístralo con «Mover stock»\.$/, (m) => `But the initial stock could not be recorded (${m[1]}). Record it with “Move stock”.`],
        [/^(.+) registrada\. Stock actual: (.+)\.$/, (m) => `${(({ "Entrada": "Entry", "Pérdida": "Loss", "Daño": "Damage", "Uso interno": "Internal use", "Ajuste": "Adjustment", "Ajuste positivo": "Adjustment", "Ajuste negativo": "Adjustment", "Venta": "Sale" })[m[1]] || m[1])} recorded. Current stock: ${m[2]}.`],
        [/^La fila (\d+) tiene columnas incorrectas\.$/, (m) => `Row ${m[1]} has incorrect columns.`],
        [/^La fila (\d+) .*No se importó nada\.$/, (m) => `Row ${m[1]} has invalid data. Nothing was imported.`],
        [/^El archivo tiene demasiadas filas \(máximo (\d+)\)\.$/, (m) => `The file has too many rows (maximum ${m[1]}).`],
        [/^Importación completada\. Ahora tienes (.+)\.$/, (m, tr) => `Import complete. You now have ${tr(m[1]) || m[1]}.`],
        [/^Encontramos (\d+) operaci[oó]n(?:es)? guardadas? en este navegador, de antes de crear tu cuenta\.\s*(.*)$/s, (m, tr) => `We found ${m[1]} operation${m[1] === "1" ? "" : "s"} saved in this browser, from before you created your account. ` + (tr(m[2]) || m[2])],
        [/^La contraseña debe tener al menos (\d+) caracteres\.$/, (m) => `The password must be at least ${m[1]} characters long.`],
        [/^Usa al menos (\d+) caracteres, con letras y números\.$/, (m) => `Use at least ${m[1]} characters, with letters and numbers.`],
        [/^¿Deseas eliminar la operación "(.+)"\?$/, (m) => `Do you want to delete the operation "${m[1]}"?`],
        [/^¿Desactivar «(.+)»\? No se borra: su historial se conserva y puedes reactivarlo\.$/, (m) => `Deactivate “${m[1]}”? It is not deleted: its history is kept and you can reactivate it.`],
        [/^¿Eliminar «(.+)» para siempre\? Se borran también sus movimientos de stock\. Esto no se puede deshacer\.$/, (m) => `Delete “${m[1].replace(/ · Talla /g, " · Size ")}” forever? Its stock movements are also deleted. This cannot be undone.`],
        [/^No se pudo (eliminar|guardar la operación|importar|subir|eliminar la cuenta|leer la suscripción|crear ninguna talla): (.*)$/, (m, tr) => ({ "eliminar": "Could not delete", "guardar la operación": "Could not save the operation", "importar": "Could not import", "subir": "Could not upload", "eliminar la cuenta": "Could not delete the account", "leer la suscripción": "Could not read the subscription", "crear ninguna talla": "No size could be created" })[m[1]] + ": " + (tr(m[2]) || m[2])],
        [/^No se pudieron (cargar las operaciones|borrar las anteriores|subir): (.*)$/, (m, tr) => ({ "cargar las operaciones": "Could not load the operations", "borrar las anteriores": "Could not delete the previous ones", "subir": "Could not upload" })[m[1]] + ": " + (tr(m[2]) || m[2])],
        [/^Error al importar CSV: (.*)$/, (m, tr) => "Error importing CSV: " + (tr(m[1]) || m[1])],
        [/ · T\. /g, () => " · Size ", true],
        [/ · Talla /g, () => " · Size ", true],
        [/ — stock actual: /g, () => " — current stock: ", true],
        [/^([A-Z]{3}) - .+$/, (m) => { try { return `${m[1]} - ${new Intl.DisplayNames(["en"], { type: "currency" }).of(m[1])}`; } catch (e) { return null; } }]
    ];

    /* ---------- Motor de traducción ---------- */
    function normal(s) { return s.replace(/\s+/g, " ").trim(); }

    const paquete = () => (idioma === "pt" ? window.GP_PT : (window.GP_LANGS || {})[idioma]) || null;
    /* pt, fr y zh viven en su propio archivo y se cargan solo si se usan
       (antes se descargaban siempre: ~43 KB gzip para quien usa español). */
    const CON_ARCHIVO = ["pt", "fr", "zh"];
    const listo = () => !CON_ARCHIVO.includes(idioma) || !!paquete();
    const cargando = Object.create(null);
    function cargarPaquete(cod) {
        if (!CON_ARCHIVO.includes(cod)) return Promise.resolve();
        if (!cargando[cod]) {
            cargando[cod] = new Promise((ok) => {
                const s = document.createElement("script");
                s.src = "js/idioma-" + cod + ".js";
                s.onload = ok;
                s.onerror = () => { delete cargando[cod]; ok(); };
                document.head.appendChild(s);
            });
        }
        return cargando[cod];
    }
    /* Diccionarios con las claves normalizadas (sin espacios sobrantes), para que
       un texto con espacio al inicio o al final también se encuentre. */
    const normalizados = new Map();
    function normalizar(obj) {
        if (!normalizados.has(obj)) {
            const n = Object.create(null);
            for (const k of Object.keys(obj)) n[normal(k)] = obj[k];
            normalizados.set(obj, n);
        }
        return normalizados.get(obj);
    }
    const dic = () => normalizar(paquete() ? paquete().D : D);
    const reglas = () => (paquete() ? paquete().R : R);

    function traducir(texto) {
        const t = normal(texto);
        if (!t) return null;
        const DD = dic();
        if (DD[t] !== undefined) return DD[t];
        for (const regla of reglas()) {
            const [re, fn, global] = regla;
            if (global) {
                if (re.test(t)) { re.lastIndex = 0; return t.replace(re, fn); }
                continue;
            }
            const m = t.match(re);
            if (m) {
                const r = fn(m, traducir);
                if (r) return r;
            }
        }
        // "Prefijo: resto"
        const i = t.indexOf(": ");
        if (i > 3) {
            const a = DD[t.slice(0, i)];
            if (a) return a + ": " + (traducir(t.slice(i + 2)) || t.slice(i + 2));
        }
        // Varias frases o líneas
        const partes = t.split(/(?<=[.!?:…])\s+/);
        if (partes.length > 1) {
            const out = partes.map((p) => traducir(p));
            if (out.some(Boolean)) return partes.map((p, k) => out[k] || p).join(" ");
        }
        return null;
    }

    function traducirTextoLargo(texto) {
        // Para confirm(): conserva los saltos de línea
        return texto.split(/(\n+)/).map((p) => (/^\n+$/.test(p) ? p : (traducir(p) || p))).join("");
    }

    /* ---------- Aplicar al documento ---------- */
    const ATRIBUTOS = ["placeholder", "aria-label", "title", "alt", "data-precio"];
    const textos = new WeakMap();   // nodo de texto -> { es, tr }  (tr = texto traducido actual)
    const attrs = new WeakMap();    // elemento -> { atributo: { es, tr } }
    let aplicando = false;

    function conEspacios(original, nuevo) {
        const ini = original.match(/^\s*/)[0];
        const fin = original.match(/\s*$/)[0];
        return ini + nuevo + fin;
    }

    function nodoTexto(nodo) {
        const p = nodo.parentElement;
        if (!p || p.closest("script,style,textarea,.marca h1,.marca-nombre,[data-no-traducir]")) return;
        const valor = nodo.nodeValue;
        const reg = textos.get(nodo);

        if (idioma === "es") {
            if (reg && valor === reg.tr) nodo.nodeValue = reg.es;
            return;
        }
        const base = reg && valor === reg.tr ? reg.es : valor;
        if (reg && valor === reg.tr && reg.lang === idioma) return;
        const tr = traducir(base);
        if (tr && tr !== normal(base)) {
            const nuevo = conEspacios(base, tr);
            textos.set(nodo, { es: base, tr: nuevo, lang: idioma });
            nodo.nodeValue = nuevo;
        } else if (reg && valor === reg.tr) {
            nodo.nodeValue = reg.es;
            textos.delete(nodo);
        }
    }

    function atributosElemento(el) {
        for (const a of ATRIBUTOS) {
            if (!el.hasAttribute || !el.hasAttribute(a)) continue;
            const valor = el.getAttribute(a);
            const mapa = attrs.get(el) || {};
            const reg = mapa[a];
            if (idioma === "es") {
                if (reg && valor === reg.tr) el.setAttribute(a, reg.es);
                continue;
            }
            const base = reg && valor === reg.tr ? reg.es : valor;
            if (reg && valor === reg.tr && reg.lang === idioma) continue;
            const tr = traducir(base);
            if (tr && tr !== base) {
                mapa[a] = { es: base, tr, lang: idioma };
                attrs.set(el, mapa);
                el.setAttribute(a, tr);
            } else if (reg && valor === reg.tr) {
                el.setAttribute(a, reg.es);
            }
        }
    }

    function recorrer(raizNodo) {
        if (raizNodo.nodeType === 3) { nodoTexto(raizNodo); return; }
        if (raizNodo.nodeType !== 1) return;
        atributosElemento(raizNodo);
        const w = document.createTreeWalker(raizNodo, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        let n;
        while ((n = w.nextNode())) {
            if (n.nodeType === 3) nodoTexto(n);
            else atributosElemento(n);
        }
    }

    let tituloEs = null;
    function titulo() {
        if (tituloEs === null) tituloEs = document.title;
        const TITULO_ES = "GananciaPro | Control de ingresos, gastos e inventario para tu negocio";
        if (idioma === "en") {
            document.title = (tituloEs === TITULO_ES ? "GananciaPro | Income, expense and inventory control for your business" : tituloEs);
        } else if (idioma === "zh") {
            document.title = (tituloEs === TITULO_ES ? "GananciaPro | 为你的生意管理收入、支出和库存" : tituloEs);
        } else if (idioma === "fr") {
            document.title = (tituloEs === TITULO_ES ? "GananciaPro | Suivi des revenus, dépenses et stock pour votre entreprise" : tituloEs);
        } else if (idioma === "pt") {
            document.title = (tituloEs === TITULO_ES ? "GananciaPro | Controle de receitas, despesas e estoque para o seu negócio" : tituloEs);
        } else document.title = tituloEs;
        const meta = document.querySelector('meta[name="description"]');
        if (meta) {
            if (!meta.dataset.es) meta.dataset.es = meta.content;
            meta.content = idioma === "en"
                ? "GananciaPro: manage your income, expenses and warehouse in one place. 14-day free trial, no card needed."
                : idioma === "zh"
                    ? "GananciaPro：在一个地方管理你的收入、支出和库存。免费试用14天，无需银行卡。"
                    : idioma === "fr"
                    ? "GananciaPro : gérez vos revenus, dépenses et stock au même endroit. Essai gratuit de 14 jours, sans carte."
                    : idioma === "pt"
                    ? "GananciaPro: controle suas receitas, despesas e estoque em um só lugar. Teste grátis por 14 dias, sem cartão."
                    : meta.dataset.es;
        }
    }

    function aplicarTodo() {
        if (!listo()) {
            // Idioma en archivo aparte aún no descargado: se aplica al llegar.
            const cod = idioma;
            cargarPaquete(cod).then(() => { if (idioma === cod && listo()) aplicarTodo(); });
            return;
        }
        aplicando = true;
        try {
            raiz.setAttribute("lang", idioma);
            recorrer(document.body);
            titulo();
            actualizarBoton();
        } finally {
            aplicando = false;
        }
    }

    const observador = new MutationObserver((cambios) => {
        if (aplicando || idioma === "es" || !listo()) return;
        aplicando = true;
        try {
            for (const c of cambios) {
                if (c.type === "characterData") nodoTexto(c.target);
                else if (c.type === "attributes") atributosElemento(c.target);
                else c.addedNodes.forEach((n) => recorrer(n));
            }
        } finally {
            aplicando = false;
        }
    });

    /* ---------- Mensajes del navegador (confirm / alert) ---------- */
    const confirmarOriginal = window.confirm.bind(window);
    const promptOriginal = window.prompt.bind(window);
    const alertaOriginal = window.alert.bind(window);
    window.confirm = (m) => confirmarOriginal(idioma !== "es" && listo() ? traducirTextoLargo(String(m)) : m);
    window.prompt = (m, d) => promptOriginal(idioma !== "es" && listo() ? traducirTextoLargo(String(m)) : m, d);
    window.alert = (m) => alertaOriginal(idioma !== "es" && listo() ? traducirTextoLargo(String(m)) : m);

    /* ---------- Botón de idioma: abre un menú con los tres idiomas ---------- */
    const IDIOMAS = [["es", "Español"], ["en", "English"], ["pt", "Português"], ["fr", "Français"], ["zh", "中文"]];
    const AYUDA = { fr: "Langue : Français. Changer de langue", zh: "语言：中文。切换语言", es: "Idioma: Español. Cambiar idioma", en: "Language: English. Change language", pt: "Idioma: Português. Mudar idioma" };
    let botones = [];
    let menu = null;
    let origen = null;

    function actualizarBoton() {
        for (const b of botones) {
            b.textContent = idioma.toUpperCase();
            b.setAttribute("aria-label", AYUDA[idioma]);
            b.setAttribute("aria-haspopup", "menu");
            b.setAttribute("aria-expanded", menu && !menu.hidden && origen === b ? "true" : "false");
            b.title = AYUDA[idioma];
        }
        if (menu) {
            for (const it of menu.querySelectorAll("[data-lang]")) it.setAttribute("aria-checked", it.dataset.lang === idioma ? "true" : "false");
        }
    }

    function cerrarMenu(devolverFoco) {
        if (!menu || menu.hidden) return;
        menu.hidden = true;
        const o = origen;
        origen = null;
        actualizarBoton();
        if (devolverFoco && o) o.focus();
    }

    function crearMenu() {
        menu = document.createElement("div");
        menu.className = "gp-menu-idioma";
        menu.setAttribute("role", "menu");
        menu.setAttribute("data-no-traducir", "");
        menu.hidden = true;
        for (const [codigo, nombre] of IDIOMAS) {
            const it = document.createElement("button");
            it.type = "button";
            it.setAttribute("role", "menuitemradio");
            it.dataset.lang = codigo;
            it.lang = codigo;
            it.textContent = nombre;
            it.addEventListener("click", () => { cerrarMenu(true); cambiar(codigo); });
            menu.appendChild(it);
        }
        menu.addEventListener("keydown", (e) => {
            const items = [...menu.querySelectorAll("[data-lang]")];
            const i = items.indexOf(document.activeElement);
            if (e.key === "Escape") { e.preventDefault(); cerrarMenu(true); }
            else if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
            else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
            else if (e.key === "Tab") cerrarMenu(false);
        });
        document.body.appendChild(menu);
        document.addEventListener("click", (e) => {
            if (menu.hidden) return;
            if (menu.contains(e.target) || (origen && origen.contains(e.target))) return;
            cerrarMenu(false);
        });
        window.addEventListener("resize", () => cerrarMenu(false));
        window.addEventListener("scroll", () => cerrarMenu(false), { passive: true });
    }

    function abrirMenu(boton) {
        if (!menu) crearMenu();
        if (!menu.hidden && origen === boton) { cerrarMenu(true); return; }
        origen = boton;
        menu.hidden = false;
        const r = boton.getBoundingClientRect();
        menu.style.top = Math.round(r.bottom + 8) + "px";
        menu.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + "px";
        actualizarBoton();
        const actual = menu.querySelector('[data-lang="' + idioma + '"]');
        if (actual) actual.focus();
    }

    function cambiar(nuevo) {
        if (!VALIDOS.includes(nuevo)) return;
        idioma = nuevo;
        try { localStorage.setItem(CLAVE, nuevo); } catch (e) { /* sin almacenamiento */ }
        aplicarTodo();
        document.dispatchEvent(new CustomEvent("gp-idioma", { detail: nuevo }));
    }

    function iniciar() {
        botones = [...document.querySelectorAll("[data-idioma-boton]")];
        for (const b of botones) b.addEventListener("click", () => abrirMenu(b));
        observador.observe(document.body, {
            childList: true, subtree: true, characterData: true,
            attributes: true, attributeFilter: ATRIBUTOS
        });
        aplicarTodo();
    }

    window.GP_IDIOMA = {
        actual: () => idioma,
        locale: () => (idioma === "en" ? "en-US" : idioma === "pt" ? "pt-BR" : idioma === "fr" ? "fr-FR" : idioma === "zh" ? "zh-CN" : "es-PE"),
        cambiar,
        traducir: (t) => (idioma !== "es" && listo() ? (traducir(t) || t) : t)
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
    else iniciar();
})();
