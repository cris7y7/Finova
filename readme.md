# 🚀 NOVYRA v3.1 — Asistente de Finanzas Personales & Inteligencia Bancaria Multi-País

**NOVYRA v3.1** es una plataforma de finanzas personales de clase comercial (Web PWA + Android APK Nativa), diseñada bajo estándares de ingeniería de producción fintech (*Revolut, N26, Nu Bank*). Ofrece privacidad absoluta, auto-registro por notificaciones bancarias universales, amortización de crédito, sincronización en tiempo real con Google Drive v3.6 y asesoría con Inteligencia Artificial.

---

## 🌟 Novedades Destacadas de la Versión 3.1 Major Release

### 📱 1. Motor Universal de Notificaciones Bancarias e Internacionales
- **Auto-Captura en Tiempo Real:** Intercepta compras y pagos de aplicaciones bancarias y SMS a nivel nativo en Android.
- **Cobertura Multipaís:**
  - 🇨🇴 **Colombia:** Nequi, Bancolombia, DaviPlata, Davivienda, Nu, BBVA, Mercado Pago, Lulo Bank, RappiPay, Banco Falabella.
  - 🇲🇽 **México:** BBVA México, Banorte, Citibanamex, Santander MX, Nu México, RappiCard MX, Mercado Pago MX.
  - 🇺🇸 **Estados Unidos:** Chase Bank, Wells Fargo, Bank of America, Citigroup, Capital One, Revolut USA, Wise, Apple Card.
  - 🇪🇺 **Europa:** Revolut, N26, Wise, BBVA España, Santander España.
  - 🇦🇷 🇨🇱 🇵🇪 **LatAm:** BCP Perú, Interbank, Itaú, Mercado Pago AR/CL/PE.
- **Detección Bilingüe e Inteligente:** Extracción con RegEx de montos (`$`, `USD`, `EUR`, `MXN`, `COP`, `CLP`, `ARS`, `PEN`) y nombres de comercios en español e inglés (`purchase at`, `spent on`, `compra en`, `pago a`).
- **Control Total de Privacidad (Switch ON/OFF):** El lector viene desactivado por defecto al instalar. El usuario decide libremente cuándo activarlo desde Ajustes.

### 📳 2. Respuestas Hápticas y Deep Links Nativos a Apps del Banco
- **Haptic Vibration Feedback:** Vibración física instantánea (`VibrationEffect`) al capturar o simular una transacción bancaria.
- **Deep Linking Nativo (`abrirAppBanco`):** Abre directamente la app oficial instalada (*Nequi, Bancolombia, Nu, DaviPlata, etc.*) desde la pantalla de extractos de cuotas.

### 💳 3. Motor de Tarjetas de Crédito, Bolsillos y Amortización Francesa
- **Desglose de Cuotas:** Progreso visual `[██████░░░░] Cuota X de Y` con cálculo automático de capital e intereses a futuro.
- **Transferencias entre Cuentas:** Transfiere dinero entre cuentas y bolsillos con descuento y abono automático.

### ☁️ 4. Google Drive Cloud Sync Engine V3.6
- **Persistencia de Token OAuth:** El acceso a la nube no caduca al cerrar la app.
- **Auto-Renovación Silenciosa:** Si la sesión expira a los 60 minutos, la app renueva el token de forma transparente sin pedir logins repetidos.
- **Auto-Sync en Tiempo Real:** Cualquier gasto agregado, editado o eliminado se sincroniza al instante en la nube.
- **Snapshots Diarios:** Puntos de restauración automáticos por fecha con 1 tap.

### 🤖 5. NOVI AI & Escáner OCR de Facturas
- **Asesor Conversacional:** Respuestas financieras contextuales en tiempo real.
- **Escáner OCR de Recibos:** Lectura inteligente de facturas físicas con visión Llama 4.

### 🔒 6. Seguridad & Privacidad Total
- **Cifrado E2E AES-256-GCM:** Encriptación local de extremo a extremo mediante clave derivada del PIN.
- **Autenticación Biométrica Nativa:** Desbloqueo rápido con Huella o Rostro.
- **Modo Incógnito (`👁️/🙈`):** Ocultamiento instantáneo de saldos.

---

## 🛠️ Stack Tecnológico

- **Core & Logic:** JavaScript ES6+ / HTML5 / Vanilla CSS3 (Custom Design Tokens)
- **Nativo Android:** Capacitor 8 + Android Native Java Bridge (`NotificationListenerService`, `Vibrator`, `Intent Deep Links`)
- **Iconografía:** SVGs Hechos a Mano estilo Heroicons & Lucide Icons
- **Seguridad:** Web Crypto API (PBKDF2, SHA-256, AES-256-GCM)
- **Nube:** Google Drive v3 REST API (OAuth 2.0 PKCE / AppData Folder)
- **IA & OCR:** Groq Llama 3.3 70B & Llama 4 Vision via Netlify Serverless Functions

---

## 📄 Licencia

© 2026 **NOVYRA Inc.** Todos los derechos reservados.
