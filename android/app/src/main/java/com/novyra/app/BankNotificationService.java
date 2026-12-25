package com.novyra.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Set;

public class BankNotificationService extends NotificationListenerService {

    private static final String TAG = "BankNotifService";
    public static final String ACTION_BANK_NOTIFICATION = "com.novyra.app.BANK_NOTIFICATION";

    // ── Canal y Notificación de Servicio Foreground Silencioso ──
    private static final String CHANNEL_ID_SILENT_RADAR = "novyra_radar_background_service";
    private static final int FOREGROUND_NOTIFICATION_ID = 88492;

    // ── Colas y Almacenamiento Persistente en SharedPreferences ──
    public static final String PREFS_QUEUE = "novyra_native_notif_queue";
    public static final String KEY_PENDING_QUEUE = "pending_queue";

    public static final String PREFS_PROCESSED_KEYS = "novyra_processed_notif_keys";
    public static final String KEY_PROCESSED_KEYS = "processed_keys";

    public static final String PREFS_DEBUG = "novyra_debug_prefs";
    public static final String KEY_LAST_RAW_NOTIF = "last_raw_notif_debug";

    // Compatibilidad heredada
    private static final String PREFS_LEGACY = "novyra_bank_notifs";
    private static final String KEY_LEGACY_PENDING = "pending_list";
    private static final String KEY_LEGACY_HISTORY = "history_list";

    // Estado del servicio
    public static volatile boolean isConnected = false;
    public static volatile BankNotificationService instance = null;

    // Cache rápido en RAM para deduplicación ultra veloz de ráfagas
    private static final Set<String> sbnKeyCache = Collections.synchronizedSet(new LinkedHashSet<String>());

    // ── Paquetes Bloqueados de Operadores de Telefonía Móvil (Anti-Spam) ──
    public static final Set<String> BLOCKED_PACKAGES = Collections.unmodifiableSet(new java.util.HashSet<>(java.util.Arrays.asList(
            "com.movistar.colombia",
            "co.com.movistar.mimovistar",
            "com.telefonica.movistar",
            "com.clarocolombia.miclaro",
            "com.claro.miclaro",
            "com.tigo.tigosports",
            "com.millicom.tigo",
            "com.tigo.mitigo",
            "co.wom.app",
            "com.virginmobile"
    )));

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        Log.d(TAG, "🟢 BankNotificationService onCreate");
        iniciarForegroundSilenciosoSiEsPosible();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        instance = this;
        iniciarForegroundSilenciosoSiEsPosible();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        isConnected = false;
        if (instance == this) {
            instance = null;
        }
        super.onDestroy();
        Log.w(TAG, "🔴 BankNotificationService onDestroy");
    }

    @Override
    public void onListenerConnected() {
        super.onListenerConnected();
        isConnected = true;
        instance = this;
        Log.d(TAG, "🟢 BankNotificationService conectado exitosamente al sistema de notificaciones");
        iniciarForegroundSilenciosoSiEsPosible();
        escanearNotificacionesActivas();
    }

    private void iniciarForegroundSilenciosoSiEsPosible() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    NotificationChannel existing = nm.getNotificationChannel(CHANNEL_ID_SILENT_RADAR);
                    if (existing == null) {
                        NotificationChannel channel = new NotificationChannel(
                                CHANNEL_ID_SILENT_RADAR,
                                "Radar Financiero en Segundo Plano",
                                NotificationManager.IMPORTANCE_MIN
                        );
                        channel.setDescription("Mantiene activo el radar de notificaciones bancarias de forma silenciosa");
                        channel.setShowBadge(false);
                        channel.enableVibration(false);
                        channel.setSound(null, null);
                        channel.setLockscreenVisibility(Notification.VISIBILITY_SECRET);
                        nm.createNotificationChannel(channel);
                    }
                }
            }

            Intent openAppIntent = new Intent(this, MainActivity.class);
            openAppIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, openAppIntent, pendingFlags);

            NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID_SILENT_RADAR)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle("NOVYRA Radar Financiero")
                    .setContentText("Radar financiero protegiendo tus cuentas en 2º plano")
                    .setPriority(NotificationCompat.PRIORITY_MIN)
                    .setCategory(NotificationCompat.CATEGORY_SERVICE)
                    .setOngoing(true)
                    .setShowWhen(false)
                    .setContentIntent(pendingIntent);

            Notification notification = builder.build();

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                startForeground(FOREGROUND_NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(FOREGROUND_NOTIFICATION_ID, notification, 0);
            } else {
                startForeground(FOREGROUND_NOTIFICATION_ID, notification);
            }

            Log.d(TAG, "🛡️ [Modo Inmortal] startForeground silencioso ejecutado con éxito");
        } catch (Throwable t) {
            Log.w(TAG, "startForeground en modo degradado (no fatal): " + t.getMessage());
        }
    }

    @Override
    public void onListenerDisconnected() {
        isConnected = false;
        if (instance == this) {
            instance = null;
        }
        super.onListenerDisconnected();
        Log.w(TAG, "⚠️ BankNotificationService desconectado. Intentando re-vincular...");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
                requestRebind(new ComponentName(this, BankNotificationService.class));
            } catch (Exception e) {
                Log.e(TAG, "Error en requestRebind desde onListenerDisconnected", e);
            }
        }
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        procesarStatusBarNotification(sbn);
    }

    /**
     * Extrae texto convirtiendo de forma segura cualquier CharSequence/SpannableString a String.
     */
    private void extraerDeBundle(Bundle extras, StringBuilder sbTitle, StringBuilder sbText) {
        if (extras == null) return;

        // EXTRA_TITLE & EXTRA_TITLE_BIG
        Object titleObj = extras.get(Notification.EXTRA_TITLE);
        if (titleObj != null) {
            String t = String.valueOf(titleObj).trim();
            if (sbTitle.length() == 0) sbTitle.append(t);
        }
        Object titleBigObj = extras.get("android.title.big");
        if (titleBigObj != null) {
            String tb = String.valueOf(titleBigObj).trim();
            if (sbTitle.length() == 0 || !sbTitle.toString().contains(tb)) {
                if (sbTitle.length() > 0) sbTitle.append(" ");
                sbTitle.append(tb);
            }
        }

        // EXTRA_TEXT
        Object textObj = extras.get(Notification.EXTRA_TEXT);
        if (textObj != null) {
            String tx = String.valueOf(textObj).trim();
            if (!sbText.toString().contains(tx)) {
                if (sbText.length() > 0) sbText.append(" ");
                sbText.append(tx);
            }
        }

        // EXTRA_BIG_TEXT
        Object bigTextObj = extras.get(Notification.EXTRA_BIG_TEXT);
        if (bigTextObj != null) {
            String bt = String.valueOf(bigTextObj).trim();
            if (!sbText.toString().contains(bt)) {
                if (sbText.length() > 0) sbText.append(" ");
                sbText.append(bt);
            }
        }

        // EXTRA_SUB_TEXT
        Object subTextObj = extras.get(Notification.EXTRA_SUB_TEXT);
        if (subTextObj != null) {
            String st = String.valueOf(subTextObj).trim();
            if (!sbText.toString().contains(st)) {
                if (sbText.length() > 0) sbText.append(" ");
                sbText.append(st);
            }
        }

        // EXTRA_SUMMARY_TEXT
        Object summaryObj = extras.get(Notification.EXTRA_SUMMARY_TEXT);
        if (summaryObj != null) {
            String sm = String.valueOf(summaryObj).trim();
            if (!sbText.toString().contains(sm)) {
                if (sbText.length() > 0) sbText.append(" ");
                sbText.append(sm);
            }
        }

        // EXTRA_INFO_TEXT
        Object infoObj = extras.get(Notification.EXTRA_INFO_TEXT);
        if (infoObj != null) {
            String inf = String.valueOf(infoObj).trim();
            if (!sbText.toString().contains(inf)) {
                if (sbText.length() > 0) sbText.append(" ");
                sbText.append(inf);
            }
        }

        // EXTRA_TEXT_LINES (CharSequence[] o ArrayList - InboxStyle)
        try {
            CharSequence[] textLines = extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES);
            if (textLines != null) {
                for (CharSequence line : textLines) {
                    if (line != null) {
                        String l = String.valueOf(line).trim();
                        if (!sbText.toString().contains(l)) {
                            if (sbText.length() > 0) sbText.append(" ");
                            sbText.append(l);
                        }
                    }
                }
            }
        } catch (Exception ignored) {}

        // EXTRA_CONVERSATION_TITLE (MessagingStyle header)
        try {
            Object convTitleObj = extras.get("android.conversationTitle");
            if (convTitleObj != null) {
                String ct = String.valueOf(convTitleObj).trim();
                if (!ct.isEmpty() && !sbTitle.toString().contains(ct)) {
                    if (sbTitle.length() > 0) sbTitle.append(" ");
                    sbTitle.append(ct);
                }
            }
        } catch (Exception ignored) {}

        // EXTRA_MESSAGES & EXTRA_HISTORIC_MESSAGES (MessagingStyle Parcelable[] Bundles: Google Messages, Samsung Messages, Google Wallet, Banking Bots)
        extraerMensajesDeMessagingStyle(extras, "android.messages", sbTitle, sbText);
        extraerMensajesDeMessagingStyle(extras, "android.historicMessages", sbTitle, sbText);
    }

    private void extraerMensajesDeMessagingStyle(Bundle extras, String key, StringBuilder sbTitle, StringBuilder sbText) {
        if (extras == null) return;
        try {
            android.os.Parcelable[] msgParcelables = extras.getParcelableArray(key);
            if (msgParcelables != null && msgParcelables.length > 0) {
                // Tomar los últimos mensajes (especialmente el más reciente en conversaciones agrupadas)
                int startIdx = Math.max(0, msgParcelables.length - 3);
                for (int i = startIdx; i < msgParcelables.length; i++) {
                    android.os.Parcelable p = msgParcelables[i];
                    if (p instanceof Bundle) {
                        Bundle msgBundle = (Bundle) p;
                        Object senderObj = msgBundle.get("sender");
                        if (senderObj != null) {
                            String sender = String.valueOf(senderObj).trim();
                            if (!sender.isEmpty() && sbTitle.length() == 0) {
                                sbTitle.append(sender);
                            }
                        }
                        Object msgTextObj = msgBundle.get("text");
                        if (msgTextObj != null) {
                            String mt = String.valueOf(msgTextObj).trim();
                            if (!mt.isEmpty() && !sbText.toString().contains(mt)) {
                                if (sbText.length() > 0) sbText.append(" ");
                                sbText.append(mt);
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
    }

    /**
     * Procesa una notificación de la barra de estado de manera universal y sin descartar por package name.
     */
    public void procesarStatusBarNotification(StatusBarNotification sbn) {
        if (sbn == null) return;

        Notification notif = sbn.getNotification();
        if (notif == null) return;

        // 1. Filtrar notificaciones continuas del sistema (descargas, música, llamadas activas)
        if (sbn.isOngoing() || (notif.flags & Notification.FLAG_ONGOING_EVENT) != 0) {
            return;
        }

        // 2. Filtrar resúmenes de grupos vacíos (evita duplicados generados por agrupamiento de SMS/WhatsApp)
        if ((notif.flags & Notification.FLAG_GROUP_SUMMARY) != 0) {
            return;
        }

        String packageName = sbn.getPackageName();
        if (packageName == null) return;

        // Ignorar nuestra propia app o procesos ruidosos de sistema/música
        String pkgLower = packageName.toLowerCase();
        if (packageName.equals(getPackageName()) ||
            pkgLower.equals("android") ||
            pkgLower.startsWith("com.android.systemui") ||
            pkgLower.contains("spotify") ||
            pkgLower.contains("systemui")) {
            return;
        }

        // 3. Extracción de texto con máxima compatibilidad
        StringBuilder sbTitle = new StringBuilder();
        StringBuilder sbText = new StringBuilder();

        // Leer tickerText si existe
        if (notif.tickerText != null && notif.tickerText.length() > 0) {
            sbText.append(String.valueOf(notif.tickerText)).append(" ");
        }

        // Leer extras principales
        Bundle extras = notif.extras;
        if (extras != null) {
            extraerDeBundle(extras, sbTitle, sbText);
        }

        // Leer publicVersion (por si el banco oculta datos en pantalla de bloqueo)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP && notif.publicVersion != null) {
            Bundle pubExtras = notif.publicVersion.extras;
            if (pubExtras != null) {
                extraerDeBundle(pubExtras, sbTitle, sbText);
            }
            if (notif.publicVersion.tickerText != null && notif.publicVersion.tickerText.length() > 0) {
                String pubTicker = String.valueOf(notif.publicVersion.tickerText);
                if (!sbText.toString().contains(pubTicker)) {
                    sbText.append(" ").append(pubTicker);
                }
            }
        }

        String title = sbTitle.toString().trim();
        String text = sbText.toString().trim();

        // 4. Guardar SIEMPRE en log de depuración para diagnóstico en vivo en la UI
        long postTime = sbn.getPostTime();
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("HH:mm:ss", java.util.Locale.getDefault());
        String horaStr = sdf.format(new java.util.Date(postTime > 0 ? postTime : System.currentTimeMillis()));
        String debugLog = "[" + horaStr + "] " + packageName + " | " + (title.isEmpty() ? "(sin título)" : title) + " | " + (text.isEmpty() ? "(sin texto)" : text);
        guardarUltimaNotifDebug(this, debugLog);
        Log.d(TAG, "📡 onNotificationPosted: " + debugLog);

        // 5. Filtro Anti-Spam Estricto (Bloqueo Total de Correo, Apuestas, Ofertas y Palabras Basura)
        String combined = (title + " " + text + " " + packageName).toLowerCase();

        // A. Pase VIP Condicional para Correos Transaccionales (Gmail, Outlook, etc.)
        if (isEmailPackage(packageName)) {
            if (esComprobantePagoEmail(combined)) {
                Log.d(TAG, "⭐ [Pase VIP Correo] Comprobante de pago transaccional admitido: " + packageName);
            } else {
                Log.d(TAG, "🚫 [Anti-Spam] Descartada: correo electrónico publicitario/no-transaccional (" + packageName + ")");
                return;
            }
        }

        // B. Bloqueo 100% INCONDICIONAL de apps de apuestas, casinos y compras de spam (Temu, Betplay, etc.)
        if (isBettingPackage(packageName)) {
            Log.d(TAG, "🚫 [Anti-Spam] Descartada: app de apuestas/spam bloqueada incondicionalmente (" + packageName + ")");
            return;
        }

        // C. Apps de operadores de telefonía móvil (con Pase VIP para comprobantes de pago)
        if (isCarrierPackage(packageName)) {
            if (esComprobantePagoEmail(combined)) {
                Log.d(TAG, "⭐ [Pase VIP Operador] Comprobante de pago de operador admitido: " + packageName);
            } else {
                Log.d(TAG, "🚫 [Anti-Spam] Descartada: app de operador telefónico bloqueada (" + packageName + ")");
                return;
            }
        }

        // D. Redes sociales y mensajería (WhatsApp, Telegram) solo pasan si mencionan explícitamente un banco autorizado
        if (isSocialOrMessagingPackage(packageName)) {
            if (!containsAuthorizedBank(combined)) {
                Log.d(TAG, "🚫 [Anti-Spam] Descartada: app de mensajería (" + packageName + ") sin banco autorizado");
                return;
            }
        }

        // D. Filtro Anti-Smishing / Anti-Phishing (SMS falsos con links externos para "aprobar" o "cancelar" transferencias Bre-B / bancos)
        if (containsPhishingSmishingTrap(combined)) {
            Log.w(TAG, "🛡️ [Anti-Smishing] Bloqueada notificación sospechosa con enlace externo engañoso: " + debugLog);
            return;
        }

        // D2. Filtro de palabras basura (Spam Keywords / Ofertas / Publicidad)
        if (containsSpamKeywords(combined)) {
            Log.d(TAG, "🚫 [Anti-Spam] Descartada por palabra spam/oferta: " + debugLog);
            return;
        }

        // E. Validación de transacción financiera genuina
        boolean isBank = isBankPackage(packageName) || containsAuthorizedBank(combined);
        boolean hasAction = hasFinancialTransactionAction(combined);
        boolean hasMonetary = combined.contains("$") ||
                              combined.contains("cop") ||
                              combined.contains("usd") ||
                              java.util.regex.Pattern.compile("\\d{1,3}[.,]\\d{3}").matcher(title + " " + text).find();

        if (!isBank && !(hasAction && hasMonetary)) {
            Log.d(TAG, "🚫 [Anti-Spam] Descartada por no ser transacción financiera genuina: " + debugLog);
            return;
        }

        // F. Escudo de Deduplicación Temporal (15 minutos = 900.000 ms) por Monto y CUS
        long parsedMonto = extraerMontoNumerico(title + " " + text);
        String cus = extraerCus(title + " " + text);
        long now = System.currentTimeMillis();

        // ── SOPORTE PUNTUAL: Envíos Nequi a Nequi sin monto numérico ──
        String combinedNorm = java.text.Normalizer.normalize(combined, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        boolean isNequiPkgOrText = (packageName != null && packageName.equalsIgnoreCase("com.nequi.MobileApp")) || combinedNorm.contains("nequi");
        boolean isNequiEnvioSinMonto = isNequiPkgOrText && (
            combinedNorm.contains("tu plata llego con exito") ||
            combinedNorm.contains("envio exitoso") ||
            combinedNorm.contains("nequi destino")
        );

        if (parsedMonto <= 0 && isNequiEnvioSinMonto) {
            String sbnKey = sbn.getKey();
            String uniqueId = (sbnKey != null ? sbnKey : (packageName + "_" + postTime)) + "_" + postTime;

            if (sbnKeyCache.contains(uniqueId) || esNotificacionYaProcesada(this, uniqueId)) {
                return;
            }

            try {
                sbnKeyCache.add(uniqueId);
                if (sbnKeyCache.size() > 200) {
                    String first = sbnKeyCache.iterator().next();
                    sbnKeyCache.remove(first);
                }
                registrarNotificacionProcesada(this, uniqueId);

                JSONObject json = new JSONObject();
                json.put("id", uniqueId);
                json.put("packageName", packageName);
                json.put("title", title);
                json.put("text", text);
                json.put("timestamp", postTime > 0 ? postTime : System.currentTimeMillis());
                json.put("monto", 0);
                json.put("sinMonto", true);
                json.put("autoRegistrado", false);
                json.put("requiereConfirmacion", true);
                json.put("banco", "Nequi");
                json.put("comercio", "Envío Nequi");

                String payload = json.toString();

                encolarNotificacionNativa(this, json);
                guardarNotificacionEnDisco(this, payload);
                vibrarRespuestaHaptica();

                if (MainActivity.isActivityVisible) {
                    Intent intent = new Intent(ACTION_BANK_NOTIFICATION);
                    intent.setPackage(getPackageName());
                    intent.putExtra("payload", payload);
                    sendBroadcast(intent);
                    Log.d(TAG, "⚡ [Nequi Sin Monto] App en primer plano: señal ACTION_BANK_NOTIFICATION emitida");
                } else {
                    Log.d(TAG, "💤 [Nequi Sin Monto] App en segundo plano: lanzando aviso local interactivo");
                    lanzarAvisoLocalNequi("💜 Envío Nequi detectado: Toca para indicar cuánto enviaste", "Toca para indicar cuánto enviaste");
                }

                Log.d(TAG, "⚡ [Nequi Sin Monto] Notificación capturada y encolada con éxito: " + payload);
                return;
            } catch (Exception e) {
                Log.e(TAG, "Error procesando envío Nequi sin monto", e);
                return;
            }
        }

        boolean esFusionCruzada90s = false;
        String merchantKey = (packageName + "|" + title + "|" + text).toLowerCase();
        synchronized (recentTxList) {
            recentTxList.removeIf(rt -> (now - rt.timestamp) > 900000L);
            for (RecentTx rt : recentTxList) {
                boolean sameCus = !cus.isEmpty() && cus.equalsIgnoreCase(rt.cus);
                boolean sameAmountWithin15Min = (parsedMonto > 0 && rt.amount == parsedMonto);
                boolean sameAmountWithin90Sec = sameAmountWithin15Min && ((now - rt.timestamp) <= 90000L);
                boolean exactSameNotificationText = merchantKey.equals(rt.rawKey) && ((now - rt.timestamp) <= 180000L);

                if (sameCus || exactSameNotificationText) {
                    Log.d(TAG, "🛡️ [Deduplicación Exacta/CUS] Duplicado idéntico descartado. Monto: " + parsedMonto + ", CUS: " + cus);
                    return;
                }

                if (sameAmountWithin90Sec) {
                    // En ventana de 90s del mismo monto (ej: App Bancaria + SMS + Gmail + Google Wallet),
                    // permitimos el paso con flag posibleFusion90s=true para que JS fusione el comercio específico
                    // o deduplique inteligentemente sin restar dos veces del widget nativo.
                    esFusionCruzada90s = true;
                    Log.d(TAG, "🔄 [Ventana 90s] Segunda señal del mismo monto admitida hacia JS para fusión/dedup sin doble cobro en widget. Monto: " + parsedMonto);
                    break;
                }
            }
            if (!esFusionCruzada90s && (parsedMonto > 0 || !cus.isEmpty())) {
                recentTxList.add(new RecentTx(now, parsedMonto, cus, merchantKey));
            }
        }

        // 6. Clave única de la notificación para deduplicación robusta
        String sbnKey = sbn.getKey();
        String uniqueId = (sbnKey != null ? sbnKey : (packageName + "_" + postTime)) + "_" + postTime;

        if (sbnKeyCache.contains(uniqueId) || esNotificacionYaProcesada(this, uniqueId)) {
            return;
        }

        try {
                // Registrar para deduplicación
                sbnKeyCache.add(uniqueId);
                if (sbnKeyCache.size() > 200) {
                    String first = sbnKeyCache.iterator().next();
                    sbnKeyCache.remove(first);
                }
                registrarNotificacionProcesada(this, uniqueId);

                JSONObject json = new JSONObject();
                json.put("id", uniqueId);
                json.put("packageName", packageName);
                json.put("title", title);
                json.put("text", text);
                json.put("timestamp", postTime > 0 ? postTime : System.currentTimeMillis());
                json.put("monto", parsedMonto);
                json.put("sinMonto", false);
                json.put("autoRegistrado", true);
                json.put("requiereConfirmacion", false);
                json.put("posibleFusion90s", esFusionCruzada90s);

                // Asignar banco espejo exacto si el comprobante especifica "Pagaste con Nequi / Bancolombia / DaviPlata"
                if (combinedNorm.contains("pagaste con nequi") || combinedNorm.contains("con nequi") || (isEmailPackage(packageName) && combinedNorm.contains("nequi"))) {
                    json.put("banco", "Nequi");
                } else if (combinedNorm.contains("pagaste con bancolombia") || combinedNorm.contains("con bancolombia") || (isEmailPackage(packageName) && combinedNorm.contains("bancolombia"))) {
                    json.put("banco", "Bancolombia");
                } else if (combinedNorm.contains("pagaste con daviplata") || (isEmailPackage(packageName) && combinedNorm.contains("daviplata"))) {
                    json.put("banco", "DaviPlata");
                }

                String payload = json.toString();

                // 1. Guardar SIEMPRE E INCONDICIONALMENTE en la cola nativa en disco con .commit()
                encolarNotificacionNativa(this, json);

                // 2. Guardar en histórico general en disco con .commit()
                guardarNotificacionEnDisco(this, payload);

                // 3. Vibración háptica de confirmación de captura
                if (!esFusionCruzada90s) {
                    vibrarRespuestaHaptica();
                }

                // 4. Actualización en tiempo real del Widget de escritorio en 2º plano (evitar doble resta si es fusión 90s)
                if (!esFusionCruzada90s) {
                    actualizarWidgetDesdeSegundoPlano(uniqueId, parsedMonto, title, text);
                    NOVYRAWidget.forzarActualizacion(this);
                }

                // 5. Solo si MainActivity está visible, disparar señal ligera para que JS drene la cola
                if (MainActivity.isActivityVisible) {
                    Intent intent = new Intent(ACTION_BANK_NOTIFICATION);
                    intent.setPackage(getPackageName());
                    intent.putExtra("payload", payload);
                    sendBroadcast(intent);
                    Log.d(TAG, "⚡ App en primer plano: señal ACTION_BANK_NOTIFICATION emitida");
                } else {
                    Log.d(TAG, "💤 App en segundo plano: auto-registro silencioso asegurado en disco");
                }

                Log.d(TAG, "⚡ Notificación bancaria auto-registrada y encolada con éxito: " + payload);
            } catch (Exception e) {
                Log.e(TAG, "Error procesando notificación bancaria", e);
            }
        }

    /**
     * Actualiza en tiempo real el saldo de DISPONIBLE REAL y gasto del widget en la pantalla de inicio
     * cuando llega una notificación bancaria mientras la app está en segundo plano o cerrada.
     */
    private void actualizarWidgetDesdeSegundoPlano(String notifId, long monto, String title, String text) {
        if (monto <= 0 || notifId == null) return;
        try {
            SharedPreferences prefs = getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);

            // 1. Evitar aplicar dos veces la misma notificación al saldo del widget
            String appliedRaw = prefs.getString("widget_notifs_applied", "[]");
            JSONArray appliedArr = new JSONArray(appliedRaw);
            for (int i = 0; i < appliedArr.length(); i++) {
                if (notifId.equals(appliedArr.optString(i))) {
                    Log.d(TAG, "🛡️ [Widget 2º Plano] Notificación ya aplicada al widget: " + notifId);
                    return;
                }
            }

            // 2. Transacciones declinadas o transfiya pendiente de aceptación no alteran saldo
            String combinedLower = (title + " " + text).toLowerCase();
            boolean isDeclinada = combinedLower.contains("declinada") || combinedLower.contains("rechazada") ||
                                  combinedLower.contains("sin fondos") || combinedLower.contains("rechazado") ||
                                  combinedLower.contains("declinado");
            if (isDeclinada) {
                Log.d(TAG, "🛡️ [Widget 2º Plano] Transacción declinada ignorada para el saldo del widget");
                return;
            }

            boolean isTransfiya12H = combinedLower.contains("transfiya") &&
                    (combinedLower.contains("12 horas") || combinedLower.contains("pendiente") || combinedLower.contains("acepta"));
            if (isTransfiya12H) {
                Log.d(TAG, "🛡️ [Widget 2º Plano] Transfiya pendiente ignorada para el saldo del widget");
                return;
            }

            // 3. Determinar naturaleza: Reverso, Ingreso o Gasto
            boolean isReverso = combinedLower.contains("reverso") || combinedLower.contains("reversada") ||
                                combinedLower.contains("reversado") || combinedLower.contains("devolucion") ||
                                combinedLower.contains("devolución");

            boolean esGastoExplicito = combinedLower.contains("compra") || combinedLower.contains("compraste") ||
                                       combinedLower.contains("pago") || combinedLower.contains("pagaste") ||
                                       combinedLower.contains("retiro") || combinedLower.contains("enviaste") ||
                                       combinedLower.contains("transferiste") || combinedLower.contains("retiraste");

            boolean esIngreso = (combinedLower.contains("recibiste") || combinedLower.contains("te transfirieron") ||
                                 combinedLower.contains("te enviaron") || combinedLower.contains("te consignaron") ||
                                 combinedLower.contains("consignacion recibida") || combinedLower.contains("consignación recibida") ||
                                 combinedLower.contains("abono a tu favor") || combinedLower.contains("venta aprobada") ||
                                 combinedLower.contains("cobro exitoso") || combinedLower.contains("venta en bold") ||
                                 combinedLower.contains("venta en wompi")) && !esGastoExplicito;

            // 4. Leer saldos actuales de SharedPreferences (CapacitorStorage)
            String dispRealStr = prefs.getString("widget_disponibleReal", null);
            String totalMesStr = prefs.getString("widget_totalMes", null);
            String totalHoyStr = prefs.getString("widget_totalHoy", null);

            double dispReal = 0;
            if (dispRealStr != null && !dispRealStr.isEmpty()) {
                try { dispReal = Double.parseDouble(dispRealStr); } catch (Exception ignored) {}
            }
            double totalMes = 0;
            if (totalMesStr != null && !totalMesStr.isEmpty()) {
                try { totalMes = Double.parseDouble(totalMesStr); } catch (Exception ignored) {}
            }
            double totalHoy = 0;
            if (totalHoyStr != null && !totalHoyStr.isEmpty()) {
                try { totalHoy = Double.parseDouble(totalHoyStr); } catch (Exception ignored) {}
            }

            // 5. Aplicar delta según tipo de transacción
            if (isReverso || esIngreso) {
                dispReal += monto;
                if (isReverso) {
                    totalHoy = Math.max(0, totalHoy - monto);
                    totalMes = Math.max(0, totalMes - monto);
                }
            } else {
                dispReal = Math.max(0, dispReal - monto);
                totalHoy += monto;
                totalMes += monto;
            }

            // 6. Registrar ID para que no se descuente dos veces
            appliedArr.put(notifId);
            while (appliedArr.length() > 100) {
                appliedArr.remove(0);
            }

            // 7. Guardar en SharedPreferences de forma inmediata con .commit()
            prefs.edit()
                 .putString("widget_disponibleReal", String.valueOf(dispReal))
                 .putString("widget_totalMes", String.valueOf(totalMes))
                 .putString("widget_totalHoy", String.valueOf(totalHoy))
                 .putString("widget_notifs_applied", appliedArr.toString())
                 .commit();

            Log.d(TAG, "⚡ [Widget 2º Plano] Saldo actualizado con .commit(): DispReal=" + dispReal + ", Hoy=" + totalHoy + ", Mes=" + totalMes);

            // 8. Forzar actualización inmediata del widget en la pantalla de inicio
            NOVYRAWidget.forzarActualizacion(this);

            // 9. Enviar broadcast explícito de actualización a AppWidgetManager
            Intent updateIntent = new Intent(this, NOVYRAWidget.class);
            updateIntent.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
            int[] ids = AppWidgetManager.getInstance(this).getAppWidgetIds(new ComponentName(this, NOVYRAWidget.class));
            updateIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
            sendBroadcast(updateIntent);

        } catch (Exception e) {
            Log.e(TAG, "Error actualizando widget en segundo plano desde BankNotificationService", e);
        }
    }

    /**
     * Escanea todas las notificaciones actualmente activas en la barra de estado.
     */
    public void escanearNotificacionesActivas() {
        try {
            StatusBarNotification[] active = getActiveNotifications();
            if (active != null && active.length > 0) {
                Log.d(TAG, "🔍 Escaneando " + active.length + " notificaciones activas en barra de estado");
                for (StatusBarNotification sbn : active) {
                    if (sbn != null) {
                        procesarStatusBarNotification(sbn);
                    }
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Error escaneando notificaciones activas en barra", e);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // MÉTODOS DE DIAGNÓSTICO EN VIVO
    // ══════════════════════════════════════════════════════════════════════════

    public static synchronized void guardarUltimaNotifDebug(Context context, String debugText) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_DEBUG, Context.MODE_PRIVATE);
            prefs.edit().putString(KEY_LAST_RAW_NOTIF, debugText).commit();
        } catch (Exception e) {
            Log.e(TAG, "Error guardando last_raw_notif_debug", e);
        }
    }

    public static synchronized String obtenerUltimaNotifDebug(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_DEBUG, Context.MODE_PRIVATE);
            return prefs.getString(KEY_LAST_RAW_NOTIF, "Ninguna notificación capturada aún por el sistema");
        } catch (Exception e) {
            return "Error leyendo señal de depuración";
        }
    }

    public static synchronized int contarNotificacionesPendientesNativas(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_QUEUE, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PENDING_QUEUE, "[]");
            JSONArray arr = new JSONArray(raw);
            return arr.length();
        } catch (Exception e) {
            return 0;
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // MÉTODOS DE COLA PERSISTENTE (novyra_native_notif_queue) - TWO-PHASE COMMIT
    // ══════════════════════════════════════════════════════════════════════════

    public static synchronized void encolarNotificacionNativa(Context context, JSONObject notifObj) {
        if (context == null || notifObj == null) return;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_QUEUE, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PENDING_QUEUE, "[]");
            JSONArray arr = new JSONArray(raw);

            // Evitar duplicados por id en la cola persistente
            String newId = notifObj.optString("id");
            boolean yaExiste = false;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject obj = arr.optJSONObject(i);
                if (obj != null && newId.equals(obj.optString("id"))) {
                    yaExiste = true;
                    break;
                }
            }

            if (!yaExiste) {
                arr.put(notifObj);
                while (arr.length() > 100) {
                    arr.remove(0);
                }
                boolean ok = prefs.edit().putString(KEY_PENDING_QUEUE, arr.toString()).commit();
                Log.d(TAG, "💾 [commit] Cola nativa guardada en disco. Pendientes: " + arr.length() + ", éxito: " + ok);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error encolando notificación en disco", e);
        }
    }

    public static synchronized String obtenerNotificacionesPendientesNativas(Context context) {
        if (context == null) return "[]";
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_QUEUE, Context.MODE_PRIVATE);
            return prefs.getString(KEY_PENDING_QUEUE, "[]");
        } catch (Exception e) {
            Log.e(TAG, "Error leyendo cola nativa", e);
            return "[]";
        }
    }

    /**
     * Confirmación en Dos Fases (2PC / ACK):
     * Elimina ÚNICAMENTE los IDs de notificaciones que JavaScript ya guardó con éxito en localStorage.
     */
    public static synchronized void confirmarNotificacionesProcesadasPorIds(Context context, String idsJsonArray) {
        if (context == null || idsJsonArray == null || idsJsonArray.isEmpty()) return;
        try {
            JSONArray idsArr = new JSONArray(idsJsonArray);
            if (idsArr.length() == 0) return;

            java.util.HashSet<String> setIds = new java.util.HashSet<>();
            for (int i = 0; i < idsArr.length(); i++) {
                String id = idsArr.optString(i);
                if (id != null && !id.isEmpty()) {
                    setIds.add(id);
                }
            }

            SharedPreferences prefs = context.getSharedPreferences(PREFS_QUEUE, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PENDING_QUEUE, "[]");
            JSONArray arr = new JSONArray(raw);
            JSONArray nuevoArr = new JSONArray();

            int eliminados = 0;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject obj = arr.optJSONObject(i);
                if (obj != null) {
                    String id = obj.optString("id");
                    if (setIds.contains(id)) {
                        eliminados++;
                    } else {
                        nuevoArr.put(obj);
                    }
                }
            }

            boolean ok = prefs.edit().putString(KEY_PENDING_QUEUE, nuevoArr.toString()).commit();
            Log.d(TAG, "✅ [2PC ACK] Confirmados y removidos " + eliminados + " IDs de la cola nativa. Restantes en disco: " + nuevoArr.length() + ", commit: " + ok);
        } catch (Exception e) {
            Log.e(TAG, "Error confirmando notificaciones procesadas por IDs", e);
        }
    }

    public static synchronized void limpiarNotificacionesPendientesNativas(Context context) {
        if (context == null) return;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_QUEUE, Context.MODE_PRIVATE);
            prefs.edit().putString(KEY_PENDING_QUEUE, "[]").commit();
            
            // También limpiar cola heredada
            SharedPreferences legacyPrefs = context.getSharedPreferences(PREFS_LEGACY, Context.MODE_PRIVATE);
            legacyPrefs.edit().putString(KEY_LEGACY_PENDING, "[]").commit();

            Log.d(TAG, "🧹 Cola nativa de notificaciones limpiada manualmente");
        } catch (Exception e) {
            Log.e(TAG, "Error limpiando cola nativa", e);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // MÉTODOS DE DEDUPLICACIÓN PERSISTENTE (novyra_processed_notif_keys)
    // ══════════════════════════════════════════════════════════════════════════

    public static synchronized boolean esNotificacionYaProcesada(Context context, String uniqueId) {
        if (uniqueId == null || uniqueId.isEmpty() || context == null) return false;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_PROCESSED_KEYS, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PROCESSED_KEYS, "[]");
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                if (uniqueId.equals(arr.optString(i))) {
                    return true;
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Error consultando processed_keys", e);
        }
        return false;
    }

    public static synchronized void registrarNotificacionProcesada(Context context, String uniqueId) {
        if (uniqueId == null || uniqueId.isEmpty() || context == null) return;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_PROCESSED_KEYS, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_PROCESSED_KEYS, "[]");
            JSONArray arr = new JSONArray(raw);
            arr.put(uniqueId);
            while (arr.length() > 200) {
                arr.remove(0);
            }
            prefs.edit().putString(KEY_PROCESSED_KEYS, arr.toString()).commit();
        } catch (Exception e) {
            Log.e(TAG, "Error registrando processed_keys", e);
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // MÉTODOS HEREDADOS (Compatibilidad con versiones previas)
    // ══════════════════════════════════════════════════════════════════════════

    public static synchronized void guardarNotificacionEnDisco(Context context, String payload) {
        if (context == null || payload == null) return;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_LEGACY, Context.MODE_PRIVATE);
            
            String rawPending = prefs.getString(KEY_LEGACY_PENDING, "[]");
            JSONArray pendingArray = new JSONArray(rawPending);
            pendingArray.put(new JSONObject(payload));
            while (pendingArray.length() > 50) {
                pendingArray.remove(0);
            }

            String rawHist = prefs.getString(KEY_LEGACY_HISTORY, "[]");
            JSONArray histArray = new JSONArray(rawHist);
            histArray.put(new JSONObject(payload));
            while (histArray.length() > 100) {
                histArray.remove(0);
            }

            prefs.edit()
                .putString(KEY_LEGACY_PENDING, pendingArray.toString())
                .putString(KEY_LEGACY_HISTORY, histArray.toString())
                .commit();
        } catch (Exception e) {
            Log.e(TAG, "Error guardando en disco histórico", e);
        }
    }

    public static synchronized String obtenerYLimpiarNotificacionesPendientes(Context context) {
        // En Two-Phase Commit, NO se borra al leer; la eliminación requiere confirmación explícita de IDs por JS
        return obtenerNotificacionesPendientesNativas(context);
    }

    public static synchronized String obtenerNotificacionesPendientesSinLimpiar(Context context) {
        return obtenerNotificacionesPendientesNativas(context);
    }

    public static synchronized void confirmarNotificacionesProcesadas(Context context) {
        // Compatibilidad: NO borrar a ciegas toda la cola
        Log.d(TAG, "confirmarNotificacionesProcesadas(context) invocado sin IDs - protegido contra borrado masivo");
    }

    public static synchronized String obtenerHistorialPersistente(Context context) {
        if (context == null) return "[]";
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_LEGACY, Context.MODE_PRIVATE);
            return prefs.getString(KEY_LEGACY_HISTORY, "[]");
        } catch (Exception e) {
            Log.e(TAG, "Error leyendo historial persistente", e);
            return "[]";
        }
    }

    private void vibrarRespuestaHaptica() {
        try {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v != null && v.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    v.vibrate(VibrationEffect.createOneShot(120, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(120);
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Vibración no soportada", e);
        }
    }

    /**
     * Emite una notificación local del sistema cuando se detecta un envío Nequi sin monto y la app no está visible.
     */
    private void lanzarAvisoLocalNequi(String titulo, String cuerpo) {
        try {
            String channelId = "novyra_bank_alerts";
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null) {
                NotificationChannel channel = nm.getNotificationChannel(channelId);
                if (channel == null) {
                    channel = new NotificationChannel(channelId, "Alertas y Notificaciones", NotificationManager.IMPORTANCE_HIGH);
                    channel.setDescription("Notificaciones de compras y recordatorios financieros");
                    channel.enableVibration(true);
                    channel.setShowBadge(true);
                    nm.createNotificationChannel(channel);
                }
            }

            Intent openAppIntent = new Intent(this, MainActivity.class);
            openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getActivity(this, (int) (System.currentTimeMillis() % 10000), openAppIntent, pendingFlags);

            int notifId = (int) (System.currentTimeMillis() % 100000);
            NotificationCompat.Builder builder = new NotificationCompat.Builder(this, channelId)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle(titulo)
                    .setContentText(cuerpo)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(cuerpo))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(pendingIntent)
                    .setDefaults(Notification.DEFAULT_ALL);

            if (nm != null) {
                nm.notify(notifId, builder.build());
            }
        } catch (Throwable t) {
            Log.e(TAG, "Error lanzando aviso local de Nequi", t);
        }
    }

    /**
     * Fuerza la reconexión del NotificationListenerService usando el patrón Component State Toggle:
     * Si Android desconectó el listener por Doze o inactividad, alternar DISABLED -> ENABLED
     * despierta al NotificationManagerService y fuerza la revinculación.
     */
    public static void reconectarYRebind(Context context) {
        if (context == null) return;
        try {
            ComponentName componentName = new ComponentName(context, BankNotificationService.class);
            PackageManager pm = context.getPackageManager();
            if (pm != null) {
                pm.setComponentEnabledSetting(componentName, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
                pm.setComponentEnabledSetting(componentName, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
                Log.d(TAG, "🔄 Component State Toggle ejecutado en BankNotificationService");
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                NotificationListenerService.requestRebind(componentName);
                Log.d(TAG, "🔄 requestRebind solicitado para BankNotificationService");
            }
        } catch (Exception e) {
            Log.e(TAG, "Error en reconectarYRebind de BankNotificationService", e);
        }
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        if (sbn != null) {
            Log.d(TAG, "🛡️ [onNotificationRemoved] Evaluando captura de rescate por deslizamiento/borrado");
            procesarStatusBarNotification(sbn);
        }
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn, RankingMap rankingMap, int reason) {
        if (sbn != null) {
            Log.d(TAG, "🛡️ [onNotificationRemoved reason=" + reason + "] Evaluando captura de rescate");
            procesarStatusBarNotification(sbn);
        }
    }

    /**
     * Valida si un correo electrónico (Gmail, Outlook, etc.) contiene una prueba irrefutable
     * de comprobante de pago transaccional ejecutado (ej: Nequi / PSE / Movistar / Claro / Bancolombia).
     */
    private boolean esComprobantePagoEmail(String text) {
        if (text == null) return false;
        String norm = java.text.Normalizer.normalize(text.toLowerCase(), java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");

        // 1. Debe contener un monto válido ($X o COP X)
        boolean hasMonetary = norm.contains("$") ||
                              norm.contains("cop") ||
                              norm.contains("usd") ||
                              java.util.regex.Pattern.compile("(?:\\$|cop|por|valor|de)\\s*[:\\$]?\\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{4,})").matcher(norm).find() ||
                              java.util.regex.Pattern.compile("\\$\\s*[0-9]+").matcher(norm).find();
        if (!hasMonetary) return false;

        // 2. Filtro estricto anti-spam para correos: descartar newsletters, ofertas comerciales y alertas de seguridad
        if (norm.contains("newsletter") || norm.contains("seguridad de google") ||
            norm.contains("codigo de verificacion") || norm.contains("alerta de seguridad") ||
            norm.contains("intento de acceso") || norm.contains("iniciar sesion") ||
            norm.contains("pasate a") || norm.contains("cambiate a") || norm.contains("arma tu plan") ||
            norm.contains("gigas")) {
            return false;
        }

        // 3. Frases transaccionales estrictas requeridas
        String[] frasesTransaccionales = {
            "comprobante de pago",
            "pagaste con nequi",
            "pagaste con bancolombia",
            "pagaste con daviplata",
            "pagaste con",
            "listo tu pago en",
            "listo tu pago",
            "estado: exitoso",
            "estado exitoso",
            "pago exitoso",
            "transaccion exitosa",
            "transaccion aprobada",
            "transacción aprobada",
            "recarga exitosa",
            "pse"
        };
        for (String frase : frasesTransaccionales) {
            if (norm.contains(frase)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Clientes de correo electrónico (Gmail, Outlook, Yahoo, Samsung Mail).
     * Solo admiten notificaciones si superan el filtro esComprobantePagoEmail.
     */
    private boolean isEmailPackage(String pkg) {
        if (pkg == null) return false;
        String p = pkg.toLowerCase();
        return p.equals("com.google.android.gm") ||
               p.contains("android.gm") ||
               p.contains("outlook") ||
               p.contains("yahoo.mobile.client.android.mail") ||
               p.contains("samsung.android.email") ||
               p.contains("email.provider") ||
               p.contains("protonmail");
    }

    /**
     * Aplicaciones de apuestas, juegos de azar y compras spam bloqueadas 100% incondicionalmente.
     */
    private boolean isBettingPackage(String pkg) {
        if (pkg == null) return false;
        String p = pkg.toLowerCase();
        return p.contains("betplay") ||
               p.contains("wplay") ||
               p.contains("rushbet") ||
               p.contains("bplay") ||
               p.contains("codere") ||
               p.contains("casino") ||
               p.contains("poker") ||
               p.contains("slots") ||
               p.contains("apuesta") ||
               p.contains("lottery") ||
               p.contains("temu") ||
               p.contains("aliexpress");
    }

    /**
     * Redes sociales y mensajería (solo procesan si mencionan explícitamente un banco).
     */
    private boolean isSocialOrMessagingPackage(String pkg) {
        if (pkg == null) return false;
        String p = pkg.toLowerCase();
        return p.contains("whatsapp") ||
               p.contains("telegram") ||
               p.equals("com.facebook.katana") ||
               p.equals("com.facebook.orca") ||
               p.contains("instagram") ||
               p.contains("twitter") ||
               p.contains("tiktok");
    }

    /**
     * Escudo Anti-Smishing / Anti-Phishing:
     * En Colombia, ningún banco ni Bre-B envía enlaces web por SMS para "aprobar", "reclamar" o "cancelar" una transferencia o compra.
     */
    private boolean containsPhishingSmishingTrap(String text) {
        if (text == null) return false;
        String norm = java.text.Normalizer.normalize(text.toLowerCase(), java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        boolean hasExternalLink = norm.contains("http://") || norm.contains("https://") ||
                                  norm.contains("bit.ly/") || norm.contains("tinyurl.com/") ||
                                  norm.contains("t.co/") || norm.contains(".xyz/") || norm.contains(".top/");
        if (!hasExternalLink) return false;

        return norm.contains("aprobar el dinero") ||
               norm.contains("aceptar la transferencia") ||
               norm.contains("reclamar el dinero") ||
               norm.contains("ingrese al siguiente enlace") ||
               norm.contains("entra a este link") ||
               norm.contains("cancele aqui") ||
               norm.contains("anular la compra") ||
               norm.contains("evitar el cobro") ||
               norm.contains("bloqueo preventivo") ||
               norm.contains("seran devueltos");
    }

    /**
     * Verifica si el texto contiene explícitamente nombres de entidades bancarias o pasarelas autorizadas.
     */
    private boolean containsAuthorizedBank(String text) {
        if (text == null) return false;
        String t = text.toLowerCase();
        return t.contains("nequi") ||
               t.contains("bancolombia") ||
               t.contains("daviplata") ||
               t.contains("davivienda") ||
               t.contains("nu bank") ||
               t.contains("nubank") ||
               t.contains("nu.") ||
               java.util.regex.Pattern.compile("\\bnu\\b").matcher(t).find() ||
               t.contains("bbva") ||
               t.contains("bold") ||
               t.contains("wompi") ||
               t.contains("transfiya") ||
               t.contains("bre-b") ||
               t.contains("bre b") ||
               t.contains("lulo") ||
               t.contains("rappipay") ||
               t.contains("rappi pay") ||
               t.contains("banco de bogota") ||
               t.contains("banco de bogotá") ||
               t.contains("bancodebogota") ||
               t.contains("banco popular") ||
               t.contains("av villas") ||
               t.contains("avvillas") ||
               t.contains("banco de occidente") ||
               t.contains("caja social") ||
               t.contains("dale!") ||
               t.contains("movii") ||
               t.contains("uala") ||
               t.contains("ualá") ||
               t.contains("pibank") ||
               t.contains("littio") ||
               t.contains("global66") ||
               t.contains("dolarapp") ||
               t.contains("google wallet") ||
               t.contains("billetera de google") ||
               t.contains("google pay") ||
               t.contains("falabella") ||
               t.contains("scotiabank") ||
               t.contains("colpatria") ||
               t.contains("itau") ||
               t.contains("itaú") ||
               t.contains("santander") ||
               t.contains("mercadopago") ||
               t.contains("mercado pago") ||
               t.contains("ach colombia");
    }

    /**
     * Aplicaciones de operadores de telefonía móvil bloqueadas 100% incondicionalmente.
     */
    private boolean isCarrierPackage(String pkg) {
        if (pkg == null) return false;
        String p = pkg.toLowerCase();
        if (BLOCKED_PACKAGES.contains(p)) return true;
        for (String bp : BLOCKED_PACKAGES) {
            if (p.contains(bp) || bp.contains(p)) return true;
        }
        return p.contains("movistar") || p.contains("miclaro") || p.contains("clarocolombia") ||
               p.contains("mitigo") || p.contains("tigosports") || p.contains("wom.app") || p.contains("virginmobile");
    }

    /**
     * Palabras clave de spam / ofertas publicitarias que descartan de inmediato la notificación.
     */
    private boolean containsSpamKeywords(String text) {
        if (text == null) return false;
        String t = text.toLowerCase();
        String norm = java.text.Normalizer.normalize(t, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");

        // 1. Palabras clave de ofertas de telefonía y ventas
        String[] telecomPromoKeywords = {
            "pospago", "prepago", "pasate a", "cambiate a", "portabilidad",
            "gigas", "gb libres", "redes libres", "navega con", "todo incluido",
            "arma tu plan", "mejora tu plan", "plan movil", "plan hogar",
            "fibra optica", "doble de datos", "vigencia", "paquete de datos",
            "recarga desde", "contrata ya", "adquiere tu plan", "oferta exclusiva",
            "aprovecha", "descuento en tu factura", "compra tu paquete"
        };
        for (String pk : telecomPromoKeywords) {
            if (norm.contains(pk)) {
                return true;
            }
        }

        // 2. Marcas de telefonía combinadas con ofertas
        String[] telecomBrands = {
            "movistar", "mi movistar", "claro", "mi claro", "tigo", "wom", "virgin mobile", "etb", "une"
        };
        boolean containsTelecomBrand = false;
        for (String tb : telecomBrands) {
            if (norm.contains(tb)) {
                containsTelecomBrand = true;
                break;
            }
        }

        if (containsTelecomBrand) {
            boolean hasCarrierPaymentVIP = norm.contains("comprobante de pago") ||
                                           norm.contains("pagaste con") ||
                                           norm.contains("listo tu pago") ||
                                           norm.contains("estado: exitoso") ||
                                           norm.contains("estado exitoso") ||
                                           norm.contains("recarga exitosa") ||
                                           norm.contains("pago exitoso");
            boolean hasMarketingOffer = norm.contains("pasate") ||
                                        norm.contains("cambiate") ||
                                        norm.contains("gigas") ||
                                        norm.contains("arma tu plan") ||
                                        norm.contains("mejora tu plan") ||
                                        norm.contains("doble de datos");

            // Si incluye confirmación de pago y no es oferta publicitaria, otorgar pase VIP
            if (hasCarrierPaymentVIP && !hasMarketingOffer) {
                // Permitir comprobante de pago de operador
            } else {
                boolean isFromBank = containsAuthorizedBank(norm);
                boolean hasConfirmedPaymentVerb = norm.contains("pago exitoso") ||
                                                  norm.contains("compraste") ||
                                                  norm.contains("compra aprobada") ||
                                                  norm.contains("pago aprobado") ||
                                                  norm.contains("pago de factura") ||
                                                  norm.contains("factura pagada") ||
                                                  norm.contains("pago a ") ||
                                                  norm.contains("pagaste");
                boolean hasPromoOrPlan = norm.contains("plan pospago") ||
                                         norm.contains("plan prepago") ||
                                         norm.contains("plan movil") ||
                                         norm.contains("plan hogar") ||
                                         norm.contains("arma tu plan") ||
                                         norm.contains("mejora tu plan") ||
                                         norm.contains("oferta") ||
                                         norm.contains("promo") ||
                                         norm.contains("giga") ||
                                         norm.contains("paquete") ||
                                         norm.contains("adquiere") ||
                                         norm.contains("tarifa");

                if (!isFromBank || !hasConfirmedPaymentVerb || hasPromoOrPlan) {
                    return true;
                }
            }
        }

        // Si es un comprobante de pago validado por el pase VIP, no descartarlo por palabras comerciales
        if (esComprobantePagoEmail(norm)) {
            return false;
        }

        // 3. Filtro general de palabras basura y sorteos
        boolean isNequi = norm.contains("nequi") || norm.contains("com.nequi.mobileapp");
        if (norm.contains("reembolso") ||
            norm.contains("premio") ||
            norm.contains("premios") ||
            norm.contains("predicciones") ||
            norm.contains("sorteo") ||
            norm.contains("sorteos") ||
            norm.contains("proyecto") ||
            norm.contains("proyectos") ||
            norm.contains("impulsa") ||
            norm.contains("impulsar") ||
            norm.contains("mensaje nuevo") ||
            norm.contains("mensajes nuevos") ||
            (!isNequi && (norm.contains("amigos") || norm.contains("amigo"))) ||
            norm.contains("cupon") ||
            norm.contains("descuento") ||
            norm.contains("oferta") ||
            norm.contains("ofertas") ||
            norm.contains("promocion") ||
            norm.contains("promociones") ||
            norm.contains("plan pospago") ||
            norm.contains("plan prepago") ||
            norm.contains("deposito betplay") ||
            norm.contains("publicidad") ||
            norm.contains("jackpot") ||
            norm.contains("apuesta") ||
            norm.contains("casino")) {
            return true;
        }
        if (java.util.regex.Pattern.compile("\\b(gana|ganas|ganador|ganadores|ganaste|ganar)\\b").matcher(norm).find()) {
            return true;
        }

        return false;
    }

    // ── Estructura para Deduplicación Temporal de 15 Minutos ──
    private static class RecentTx {
        long timestamp;
        long amount;
        String cus;
        String rawKey;

        RecentTx(long ts, long amt, String cus, String rawKey) {
            this.timestamp = ts;
            this.amount = amt;
            this.cus = cus != null ? cus : "";
            this.rawKey = rawKey != null ? rawKey : "";
        }
    }

    private static final java.util.List<RecentTx> recentTxList = new java.util.ArrayList<>();

    private static long extraerMontoNumerico(String text) {
        if (text == null) return 0;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:\\$|cop|usd|por|valor|de)\\s*[:\\$]?\\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]{4,})", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(text);
        if (m.find()) {
            String raw = m.group(1).replaceAll("[^0-9]", "");
            try { return Long.parseLong(raw); } catch (Exception ignored) {}
        }
        return 0;
    }

    private static String extraerCus(String text) {
        if (text == null) return "";
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:cus|ref|referencia|aprobaci[oó]n)\\s*[:#]?\\s*([0-9a-zA-Z]{5,20})", java.util.regex.Pattern.CASE_INSENSITIVE).matcher(text);
        if (m.find()) {
            return m.group(1).trim().toLowerCase();
        }
        return "";
    }

    /**
     * Paquetes de aplicaciones financieras o billeteras digitales colombianas/internacionales
     */
    private boolean isBankPackage(String pkg) {
        if (pkg == null) return false;
        String p = pkg.toLowerCase();
        return p.contains("nequi") ||
               p.contains("bancolombia") ||
               p.contains("daviplata") ||
               p.contains("davivienda") ||
               p.startsWith("nu.") ||
               p.contains("com.nu.") ||
               p.contains("bbva") ||
               p.contains("bold") ||
               p.contains("wompi") ||
               p.contains("lulobank") ||
               p.contains("rappipay") ||
               p.contains("colpatria") ||
               p.contains("scotiabank") ||
               p.contains("falabella") ||
               p.contains("mercadopago") ||
               p.contains("bancodebogota") ||
               p.contains("bancopopular") ||
               p.contains("avvillas") ||
               p.contains("bancodeoccidente") ||
               p.contains("bancocajasocial") ||
               p.contains("co.com.dale") ||
               p.contains("movii") ||
               p.contains("uala") ||
               p.contains("pibank") ||
               p.contains("littio") ||
               p.contains("global66") ||
               p.contains("dolarapp") ||
               p.equals("com.google.android.apps.walletnfcrel") ||
               p.contains("walletnfcrel") ||
               p.contains("itau") ||
               p.contains("santander") ||
               p.contains("banco") ||
               p.contains("bank");
    }

    /**
     * Verbos y acciones de transacciones financieras reales (débitos, compras, transferencias)
     */
    private boolean hasFinancialTransactionAction(String text) {
        if (text == null) return false;
        String t = text.toLowerCase();
        return t.contains("compra") ||
               t.contains("compraste") ||
               t.contains("pago") ||
               t.contains("pagaste") ||
               t.contains("transferencia") ||
               t.contains("transferiste") ||
               t.contains("enviaste") ||
               t.contains("pasaste plata") ||
               t.contains("paso plata") ||
               t.contains("sacaste") ||
               t.contains("te cayo plata") ||
               t.contains("te cayó plata") ||
               t.contains("recibiste") ||
               t.contains("retiro") ||
               t.contains("retiraste") ||
               t.contains("abono") ||
               t.contains("cargo") ||
               t.contains("debito") ||
               t.contains("débito") ||
               t.contains("gasto") ||
               t.contains("gastaste") ||
               t.contains("aprobada") ||
               t.contains("aprobado") ||
               t.contains("exitosa") ||
               t.contains("exitoso") ||
               t.contains("reverso") ||
               t.contains("reversada") ||
               t.contains("reversado") ||
               t.contains("devolucion") ||
               t.contains("devolución") ||
               t.contains("declinada") ||
               t.contains("declinado") ||
               t.contains("rechazada") ||
               t.contains("rechazado") ||
               t.contains("purchase") ||
               t.contains("spent") ||
               t.contains("paid") ||
               t.contains("charged");
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        super.onTaskRemoved(rootIntent);
        Log.d(TAG, "⚠️ onTaskRemoved detectado (multitarea cerrada). Re-vinculando NotificationListenerService...");
        try {
            reconectarYRebind(getApplicationContext());
        } catch (Exception e) {
            Log.e(TAG, "Error en onTaskRemoved reconectando listener", e);
        }
    }
}
