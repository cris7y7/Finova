package com.novyra.app;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Log;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import android.util.Base64;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.concurrent.Executor;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.service.notification.NotificationListenerService;

public class MainActivity extends BridgeActivity {

    public static volatile boolean isActivityVisible = false;
    private static final String TAG = "NOVYRA_MAIN";
    private static final int PERMISSION_REQUEST_RECORD_AUDIO = 201;
    private static final String PREFS_SECURITY = "novyra_security_prefs";
    private static final String KEY_FLAG_SECURE = "novyra_flag_secure";

    public void aplicarFlagSecureEnVentana(final boolean enabled) {
        runOnUiThread(() -> {
            try {
                if (getWindow() != null) {
                    if (enabled) {
                        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE);
                    } else {
                        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                    }
                }
            } catch (Exception e) {
                Log.w(TAG, "Error aplicando FLAG_SECURE", e);
            }
        });
    }

    private boolean oauthYaProcesado = false;
    private String pendingWidgetAction = null;
    private boolean receiverRegistrado = false;
    private boolean jsInterfaceConfigurado = false;

    private SpeechRecognizer speechRecognizer = null;
    private Intent speechRecognizerIntent = null;

    private final BroadcastReceiver bankNotifReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            try {
                if (intent == null || !BankNotificationService.ACTION_BANK_NOTIFICATION.equals(intent.getAction())) return;
                runOnUiThread(() -> {
                    try {
                        if (isActivityVisible && getBridge() != null && getBridge().getWebView() != null) {
                            String js = "if(typeof window.sincronizarColaNotificacionesNativas === 'function'){ window.sincronizarColaNotificacionesNativas(); }";
                            getBridge().getWebView().evaluateJavascript(js, null);
                        }
                    } catch (Exception ex) {
                        Log.e(TAG, "Error notificando sync desde bankNotifReceiver", ex);
                    }
                });
            } catch (Exception e) {
                Log.e(TAG, "Error en onReceive de bankNotifReceiver", e);
            }
        }
    };

    private static final String CHANNEL_ID_ALERTS = "novyra_bank_alerts";

    private void crearCanalesNotificacion() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                CharSequence name = "Alertas y Notificaciones";
                String description = "Notificaciones de compras y recordatorios financieros";
                int importance = NotificationManager.IMPORTANCE_HIGH;
                NotificationChannel channel = new NotificationChannel(CHANNEL_ID_ALERTS, name, importance);
                channel.setDescription(description);
                channel.enableVibration(true);
                channel.setShowBadge(true);
                NotificationManager notificationManager = getSystemService(NotificationManager.class);
                if (notificationManager != null) {
                    notificationManager.createNotificationChannel(channel);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error creando canal de notificaciones", e);
            }
        }
    }

    public void emitirNotificacionSistema(String titulo, String cuerpo) {
        try {
            crearCanalesNotificacion();
            int notifId = (int) (System.currentTimeMillis() % 100000);
            NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID_ALERTS)
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setContentTitle(titulo)
                    .setContentText(cuerpo)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(cuerpo))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setDefaults(Notification.DEFAULT_ALL);

            NotificationManagerCompat notificationManager = NotificationManagerCompat.from(this);
            if (ActivityCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED || Build.VERSION.SDK_INT < 33) {
                notificationManager.notify(notifId, builder.build());
            }
        } catch (Exception e) {
            Log.e(TAG, "Error emitiendo notificación de sistema", e);
        }
    }

    private void enviarNotificacionAJS(String payload) {
        runOnUiThread(() -> {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String js = "if(typeof window.recibirNotificacionBancariaNativa === 'function'){ window.recibirNotificacionBancariaNativa(" + JSONObject.quote(payload) + "); }";
                    getBridge().getWebView().evaluateJavascript(js, null);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error al enviar notificación bancaria a JS", e);
            }
        });
    }

    private void enviarNotificacionesPendientesAJS() {
        runOnUiThread(() -> {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String js = "if(typeof window.sincronizarColaNotificacionesNativas === 'function'){ window.sincronizarColaNotificacionesNativas(); }";
                    getBridge().getWebView().evaluateJavascript(js, null);
                    Log.d(TAG, "Disparada sincronización de cola persistente nativa hacia JS");
                }
            } catch (Exception e) {
                Log.e(TAG, "Error en enviarNotificacionesPendientesAJS", e);
            }
        });
    }

    private void reconectarNotificationListenerSiEsNecesario() {
        try {
            String listeners = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
            String pkg = getPackageName();
            boolean permisoActivo = (listeners != null && listeners.contains(pkg));
            if (!permisoActivo) {
                return;
            }

            if (BankNotificationService.instance == null) {
                Log.d(TAG, "🔄 BankNotificationService no activo en memoria. Ejecutando Component State Toggle...");
                BankNotificationService.reconectarYRebind(this);
            } else {
                Log.d(TAG, "🟢 BankNotificationService activo en memoria. Escaneando notificaciones en barra...");
                BankNotificationService.instance.escanearNotificacionesActivas();
            }
        } catch (Exception e) {
            Log.w(TAG, "Error reconectando notification listener: " + e.getMessage());
        }
    }

    public boolean tieneExclusionBateriaActiva() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                return pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public void solicitarExclusionBateriaNativa() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                String pkg = getPackageName();
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null && !pm.isIgnoringBatteryOptimizations(pkg)) {
                    Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                    intent.setData(Uri.parse("package:" + pkg));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                    Log.d(TAG, "⚡ Pop-up nativo de 1 toque ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS lanzado");
                }
            }
        } catch (Exception e) {
            try {
                Intent intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            } catch (Exception ex) {
                Log.e(TAG, "Error abriendo ajustes de bateria", ex);
            }
        }
    }

    private void verificarYPedirExclusionBateriaAutoUnaVez() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                String listeners = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                boolean permisoNotif = (listeners != null && listeners.contains(getPackageName()));
                if (permisoNotif && !tieneExclusionBateriaActiva()) {
                    SharedPreferences prefs = getSharedPreferences("novyra_onboarding_prefs", Context.MODE_PRIVATE);
                    boolean yaPrompted = prefs.getBoolean("battery_opt_prompted", false);
                    if (!yaPrompted) {
                        prefs.edit().putBoolean("battery_opt_prompted", true).commit();
                        Log.d(TAG, "⚡ Solicitando exclusión de batería en 1 toque automáticamente tras conceder permiso de notificaciones");
                        new Handler(Looper.getMainLooper()).postDelayed(() -> {
                            if (!isFinishing() && !tieneExclusionBateriaActiva()) {
                                solicitarExclusionBateriaNativa();
                            }
                        }, 500);
                    }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Error en verificarYPedirExclusionBateriaAutoUnaVez", e);
        }
    }

    private void enviarTranscripcionVozAJS(String texto, boolean esFinal) {
        runOnUiThread(() -> {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String js = "if(typeof window.recibirTranscripcionVozNativa === 'function'){ window.recibirTranscripcionVozNativa(" + JSONObject.quote(texto) + ", " + esFinal + "); }";
                    getBridge().getWebView().evaluateJavascript(js, null);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error enviando transcripción a JS", e);
            }
        });
    }

    private void enviarEventoVozAJS(String tipo, String valor) {
        runOnUiThread(() -> {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    String js = "if(typeof window.recibirEventoVozNativo === 'function'){ window.recibirEventoVozNativo(" + JSONObject.quote(tipo) + ", " + JSONObject.quote(valor) + "); }";
                    getBridge().getWebView().evaluateJavascript(js, null);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error enviando evento de voz a JS", e);
            }
        });
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // OWASP MASVS Nivel 2: Anti-Tapjacking, Anti-Debugging en Release y FLAG_SECURE persistente
        try {
            if (getWindow() != null && getWindow().getDecorView() != null) {
                getWindow().getDecorView().setFilterTouchesWhenObscured(true);
            }
        } catch (Exception e) {
            Log.w(TAG, "No se pudo activar setFilterTouchesWhenObscured", e);
        }

        try {
            WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        } catch (Exception e) {
            Log.w(TAG, "No se pudo configurar setWebContentsDebuggingEnabled", e);
        }

        try {
            SharedPreferences secPrefs = getSharedPreferences(PREFS_SECURITY, Context.MODE_PRIVATE);
            boolean flagSecureActivo = secPrefs.getBoolean(KEY_FLAG_SECURE, false);
            if (flagSecureActivo) {
                aplicarFlagSecureEnVentana(true);
            }
        } catch (Exception e) {
            Log.w(TAG, "No se pudo restaurar preferencia FLAG_SECURE", e);
        }

        try {
            registrarReceiverNotificaciones();
        } catch (Exception e) {
            Log.w(TAG, "No se pudo registrar receiver en onCreate", e);
        }

        try {
            configurarJavascriptInterface();
        } catch (Exception e) {
            Log.w(TAG, "No se pudo configurar JS interface en onCreate", e);
        }

        try {
            manejarOAuthCallback(getIntent());
            manejarAccionesWidget(getIntent());
        } catch (Exception e) {
            Log.w(TAG, "Error procesando intents iniciales", e);
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        try {
            configurarJavascriptInterface();
            reconectarNotificationListenerSiEsNecesario();
            enviarNotificacionesPendientesAJS();
        } catch (Exception e) {
            Log.w(TAG, "Error re-configurando JS interface en onStart", e);
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        isActivityVisible = true;
        try {
            if (!receiverRegistrado) {
                registrarReceiverNotificaciones();
            }
            reconectarNotificationListenerSiEsNecesario();
            enviarNotificacionesPendientesAJS();
            verificarYPedirExclusionBateriaAutoUnaVez();
            ejecutarAccionWidgetPendiente();
        } catch (Exception e) {
            Log.w(TAG, "Error en onResume", e);
        }
    }

    @Override
    public void onPause() {
        isActivityVisible = false;
        super.onPause();
    }

    private void registrarReceiverNotificaciones() {
        if (receiverRegistrado) return;
        try {
            IntentFilter filter = new IntentFilter(BankNotificationService.ACTION_BANK_NOTIFICATION);
            ContextCompat.registerReceiver(this, bankNotifReceiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED);
            receiverRegistrado = true;
        } catch (Exception e) {
            Log.e(TAG, "Error registrando receiver de notificaciones bancarias", e);
        }
    }

    private void inicializarSpeechRecognizer() {
        try {
            if (speechRecognizer != null) {
                try { speechRecognizer.destroy(); } catch (Exception ignored) {}
                speechRecognizer = null;
            }

            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                Log.w(TAG, "SpeechRecognizer nativo no disponible en el sistema");
                return;
            }

            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizerIntent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-CO");
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "es-CO");
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, "es-CO");
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
            speechRecognizerIntent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());

            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {
                    enviarEventoVozAJS("estado", "escuchando");
                }

                @Override
                public void onBeginningOfSpeech() {
                    enviarEventoVozAJS("estado", "hablando");
                }

                @Override
                public void onRmsChanged(float rmsdB) {}

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {
                    enviarEventoVozAJS("estado", "procesando");
                }

                @Override
                public void onError(int error) {
                    Log.w(TAG, "SpeechRecognizer onError: " + error);
                    enviarEventoVozAJS("error", String.valueOf(error));
                }

                @Override
                public void onResults(Bundle results) {
                    if (results != null) {
                        ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        if (matches != null && !matches.isEmpty()) {
                            String texto = matches.get(0);
                            enviarTranscripcionVozAJS(texto, true);
                        }
                    }
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    if (partialResults != null) {
                        ArrayList<String> matches = partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        if (matches != null && !matches.isEmpty()) {
                            String texto = matches.get(0);
                            enviarTranscripcionVozAJS(texto, false);
                        }
                    }
                }

                @Override
                public void onEvent(int eventType, Bundle params) {}
            });
        } catch (Exception e) {
            Log.e(TAG, "Error inicializando SpeechRecognizer", e);
        }
    }

    private void iniciarSpeechRecognizerNativoDirecto() {
        runOnUiThread(() -> {
            try {
                if (speechRecognizer == null) {
                    inicializarSpeechRecognizer();
                }
                if (speechRecognizer != null && speechRecognizerIntent != null) {
                    speechRecognizer.startListening(speechRecognizerIntent);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error iniciando escucha de voz nativa", e);
            }
        });
    }

    private void configurarJavascriptInterface() {
        if (jsInterfaceConfigurado) return;
        if (getBridge() == null || getBridge().getWebView() == null) return;

        runOnUiThread(() -> {
            try {
                if (jsInterfaceConfigurado) return;
                WebView webView = getBridge().getWebView();
                if (webView == null) return;
                webView.addJavascriptInterface(new Object() {

                    @JavascriptInterface
                    public boolean tienePermisoMicrofono() {
                        return ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                    }

                    @JavascriptInterface
                    public void solicitarPermisoMicrofono() {
                        runOnUiThread(() -> {
                            if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                ActivityCompat.requestPermissions(MainActivity.this, new String[]{Manifest.permission.RECORD_AUDIO}, PERMISSION_REQUEST_RECORD_AUDIO);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void iniciarReconocimientoVozNativo() {
                        runOnUiThread(() -> {
                            try {
                                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                    ActivityCompat.requestPermissions(MainActivity.this, new String[]{Manifest.permission.RECORD_AUDIO}, PERMISSION_REQUEST_RECORD_AUDIO);
                                    return;
                                }
                                iniciarSpeechRecognizerNativoDirecto();
                            } catch (Exception e) {
                                Log.e(TAG, "Error en iniciarReconocimientoVozNativo", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void detenerReconocimientoVozNativo() {
                        runOnUiThread(() -> {
                            try {
                                if (speechRecognizer != null) {
                                    speechRecognizer.stopListening();
                                }
                            } catch (Exception e) {
                                Log.e(TAG, "Error al detener SpeechRecognizer", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void guardarArchivo(String data) {
                        try {
                            File path = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                            File file = new File(path, "novyra_backup.json");

                            FileOutputStream fos = new FileOutputStream(file);
                            fos.write(data.getBytes());
                            fos.close();

                            runOnUiThread(() ->
                                    Toast.makeText(MainActivity.this, "Backup guardado en Descargas ✅", Toast.LENGTH_LONG).show()
                            );
                        } catch (Exception e) {
                            Log.e(TAG, "Error guardando backup", e);
                            runOnUiThread(() ->
                                    Toast.makeText(MainActivity.this, "Error al guardar ❌", Toast.LENGTH_LONG).show()
                            );
                        }
                    }

                    @JavascriptInterface
                    public boolean esPermisoLectorNotificacionesActivo() {
                        try {
                            String pkgName = getPackageName();
                            String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                            return flat != null && flat.contains(pkgName);
                        } catch (Exception e) {
                            return false;
                        }
                    }

                    @JavascriptInterface
                    public void abrirAjustesLectorNotificaciones() {
                        try {
                            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
                            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(intent);
                        } catch (Exception e) {
                            try {
                                Intent intent = new Intent(Settings.ACTION_SETTINGS);
                                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                startActivity(intent);
                            } catch (Exception ex) {
                                Log.e(TAG, "No se pudieron abrir los ajustes", ex);
                            }
                        }
                    }

                    @JavascriptInterface
                    public void vibrar(int ms) {
                        try {
                            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                            if (v != null && v.hasVibrator()) {
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                    v.vibrate(VibrationEffect.createOneShot(ms > 0 ? ms : 150, VibrationEffect.DEFAULT_AMPLITUDE));
                                } else {
                                    v.vibrate(ms > 0 ? ms : 150);
                                }
                            }
                        } catch (Exception e) {
                            Log.w(TAG, "Vibración no soportada", e);
                        }
                    }

                    @JavascriptInterface
                    public void abrirAppBanco(String pkgName) {
                        try {
                            if (pkgName == null || pkgName.isEmpty()) return;

                            vibrar(120);

                            Intent intent = getPackageManager().getLaunchIntentForPackage(pkgName);
                            if (intent != null) {
                                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                startActivity(intent);
                            } else {
                                try {
                                    Intent marketIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkgName));
                                    marketIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                    startActivity(marketIntent);
                                } catch (Exception ex) {
                                    Intent webIntent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + pkgName));
                                    webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                    startActivity(webIntent);
                                }
                            }
                        } catch (Exception e) {
                            Log.e(TAG, "Error al abrir app de banco: " + pkgName, e);
                        }
                    }

                    @JavascriptInterface
                    public void actualizarWidgetNativo() {
                        try {
                            NOVYRAWidget.forzarActualizacion(MainActivity.this);
                        } catch (Exception e) {
                            Log.e(TAG, "Error al actualizar widget nativo", e);
                        }
                    }

                    @JavascriptInterface
                    public String obtenerAccionWidgetPendiente() {
                        String action = pendingWidgetAction;
                        pendingWidgetAction = null;
                        return action != null ? action : "";
                    }

                    @JavascriptInterface
                    public void sincronizarNotificacionesPendientes() {
                        runOnUiThread(() -> enviarNotificacionesPendientesAJS());
                    }

                    @JavascriptInterface
                    public String obtenerHistorialNotificacionesNativas() {
                        return BankNotificationService.obtenerHistorialPersistente(MainActivity.this);
                    }

                    @JavascriptInterface
                    public void compartirImagenBase64(String base64Data, String titulo) {
                        runOnUiThread(() -> {
                            try {
                                if (base64Data == null || base64Data.isEmpty()) return;
                                String cleanBase64 = base64Data;
                                if (cleanBase64.contains(",")) {
                                    cleanBase64 = cleanBase64.substring(cleanBase64.indexOf(",") + 1);
                                }
                                byte[] decodedBytes = Base64.decode(cleanBase64, Base64.DEFAULT);

                                File imagesFolder = new File(getCacheDir(), "shared_images");
                                if (!imagesFolder.exists()) {
                                    imagesFolder.mkdirs();
                                }
                                File imageFile = new File(imagesFolder, "novyra_resumen.png");
                                try (FileOutputStream fos = new FileOutputStream(imageFile)) {
                                    fos.write(decodedBytes);
                                    fos.flush();
                                }

                                Uri contentUri = FileProvider.getUriForFile(
                                    MainActivity.this,
                                    getPackageName() + ".fileprovider",
                                    imageFile
                                );

                                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                                shareIntent.setType("image/png");
                                shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                                shareIntent.putExtra(Intent.EXTRA_SUBJECT, titulo != null ? titulo : "Resumen Financiero NOVYRA");
                                shareIntent.putExtra(Intent.EXTRA_TEXT, "Mi resumen financiero en NOVYRA 💚");
                                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                                Intent chooser = Intent.createChooser(shareIntent, titulo != null ? titulo : "Compartir Resumen");
                                chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                startActivity(chooser);
                                Log.d(TAG, "📸 Imagen de resumen compartida nativamente vía FileProvider");
                            } catch (Exception e) {
                                Log.e(TAG, "Error compartiendo imagen base64 nativa", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void imprimirDocumentoPDF(String jobName) {
                        runOnUiThread(() -> {
                            try {
                                if (getBridge() == null || getBridge().getWebView() == null) return;
                                WebView webView = getBridge().getWebView();
                                String printJobName = (jobName != null && !jobName.trim().isEmpty()) ? jobName : "NOVYRA_Reporte";
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                                    PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                                    if (printManager != null) {
                                        PrintDocumentAdapter printAdapter = webView.createPrintDocumentAdapter(printJobName);
                                        printManager.print(printJobName, printAdapter, new PrintAttributes.Builder().build());
                                        Log.d(TAG, "🖨️ PrintManager nativo iniciado para: " + printJobName);
                                    }
                                }
                            } catch (Exception e) {
                                Log.e(TAG, "Error iniciando impresión nativa PDF", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void compartirArchivoTexto(String contenido, String nombreArchivo, String mimeType) {
                        runOnUiThread(() -> {
                            try {
                                if (contenido == null) return;
                                File filesFolder = new File(getCacheDir(), "shared_files");
                                if (!filesFolder.exists()) {
                                    filesFolder.mkdirs();
                                }
                                String fileName = (nombreArchivo != null && !nombreArchivo.trim().isEmpty()) ? nombreArchivo : "novyra_export.csv";
                                File file = new File(filesFolder, fileName);
                                try (FileOutputStream fos = new FileOutputStream(file)) {
                                    fos.write(contenido.getBytes("UTF-8"));
                                    fos.flush();
                                }

                                Uri contentUri = FileProvider.getUriForFile(
                                    MainActivity.this,
                                    getPackageName() + ".fileprovider",
                                    file
                                );

                                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                                String mType = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType : "text/csv";
                                shareIntent.setType(mType);
                                shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                                shareIntent.putExtra(Intent.EXTRA_SUBJECT, fileName);
                                shareIntent.putExtra(Intent.EXTRA_TEXT, "Reporte exportado desde NOVYRA 📊");
                                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                                Intent chooser = Intent.createChooser(shareIntent, "Compartir " + fileName);
                                chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                startActivity(chooser);
                                Log.d(TAG, "📄 Archivo compartido nativamente vía FileProvider: " + fileName);
                            } catch (Exception e) {
                                Log.e(TAG, "Error compartiendo archivo nativo", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public boolean tieneExclusionBateria() {
                        try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                                return pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
                            }
                            return true;
                        } catch (Exception e) {
                            return false;
                        }
                    }

                    @JavascriptInterface
                    public boolean tieneExclusionBateriaActiva() {
                        return MainActivity.this.tieneExclusionBateriaActiva();
                    }

                    @JavascriptInterface
                    public void solicitarExclusionBateria() {
                        runOnUiThread(() -> MainActivity.this.solicitarExclusionBateriaNativa());
                    }

                    @JavascriptInterface
                    public boolean tienePermisoNotificaciones() {
                        try {
                            String listeners = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                            String pkg = getPackageName();
                            return listeners != null && listeners.contains(pkg);
                        } catch (Exception e) {
                            return false;
                        }
                    }

                    @JavascriptInterface
                    public void abrirConfiguracionPermisoNotificaciones() {
                        runOnUiThread(() -> {
                            try {
                                Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
                                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                                startActivity(intent);
                            } catch (Exception e) {
                                Log.e(TAG, "Error abriendo ajustes de notificaciones", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public String obtenerNotificacionesPendientesNativas() {
                        return BankNotificationService.obtenerNotificacionesPendientesNativas(MainActivity.this);
                    }

                    @JavascriptInterface
                    public void limpiarNotificacionesPendientesNativas() {
                        BankNotificationService.limpiarNotificacionesPendientesNativas(MainActivity.this);
                    }

                    @JavascriptInterface
                    public void escanearNotificacionesActivas() {
                        runOnUiThread(() -> {
                            try {
                                if (BankNotificationService.instance != null) {
                                    BankNotificationService.instance.escanearNotificacionesActivas();
                                } else {
                                    BankNotificationService.reconectarYRebind(MainActivity.this);
                                }
                                enviarNotificacionesPendientesAJS();
                            } catch (Exception e) {
                                Log.e(TAG, "Error en escanearNotificacionesActivas", e);
                            }
                        });
                    }

                    @JavascriptInterface
                    public void forzarReconexionListener() {
                        runOnUiThread(() -> reconectarNotificationListenerSiEsNecesario());
                    }

                    @JavascriptInterface
                    public String obtenerEstadoDiagnosticoNotificaciones() {
                        try {
                            String listeners = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                            String pkg = getPackageName();
                            boolean permiso = (listeners != null && listeners.contains(pkg));
                            boolean conectado = BankNotificationService.isConnected;
                            int enCola = BankNotificationService.contarNotificacionesPendientesNativas(MainActivity.this);
                            String ultimaCruda = BankNotificationService.obtenerUltimaNotifDebug(MainActivity.this);

                            boolean bateriaExcluida = tieneExclusionBateriaActiva();

                            JSONObject diag = new JSONObject();
                            diag.put("permisoConcedido", permiso);
                            diag.put("servicioConectado", conectado);
                            diag.put("pendientesEnCola", enCola);
                            diag.put("ultimaNotifCruda", ultimaCruda != null ? ultimaCruda : "");
                            diag.put("bateriaExcluida", bateriaExcluida);
                            return diag.toString();
                        } catch (Exception e) {
                            Log.e(TAG, "Error obteniendo estado diagnóstico de notificaciones", e);
                            return "{\"permisoConcedido\":false,\"servicioConectado\":false,\"pendientesEnCola\":0,\"ultimaNotifCruda\":\"Error al consultar diagnóstico\",\"bateriaExcluida\":false}";
                        }
                    }

                    @JavascriptInterface
                    public void confirmarNotificacionesProcesadas(String idsJsonArray) {
                        if (idsJsonArray == null || idsJsonArray.isEmpty() || idsJsonArray.equals("[]")) {
                            return;
                        }
                        BankNotificationService.confirmarNotificacionesProcesadasPorIds(MainActivity.this, idsJsonArray);
                    }

                    @JavascriptInterface
                    public void confirmarNotificacionesProcesadas() {
                        Log.d(TAG, "confirmarNotificacionesProcesadas() sin argumentos ignorado para proteger Two-Phase Commit");
                    }

                    @JavascriptInterface
                    public String obtenerNotificacionesPendientes() {
                        return BankNotificationService.obtenerNotificacionesPendientesSinLimpiar(MainActivity.this);
                    }

                    @JavascriptInterface
                    public void emitirNotificacionLocal(String titulo, String cuerpo) {
                        runOnUiThread(() -> emitirNotificacionSistema(titulo, cuerpo));
                    }

                    @JavascriptInterface
                    public void probarNotificacionSimulada(String banco, double monto, String comercio) {
                        try {
                            String bNombre = banco != null ? banco : "Bancolombia";
                            String bTexto = "Compra por $" + ((int)monto) + " en " + comercio + " aprobada exitosamente.";
                            JSONObject json = new JSONObject();
                            json.put("packageName", "com." + bNombre.toLowerCase().replaceAll("\\s+", "") + ".app");
                            json.put("title", bNombre);
                            json.put("text", bTexto);
                            json.put("timestamp", System.currentTimeMillis());
                            String payload = json.toString();

                            BankNotificationService.guardarNotificacionEnDisco(MainActivity.this, payload);
                            
                            runOnUiThread(() -> {
                                emitirNotificacionSistema("⚡ " + bNombre, bTexto);
                                enviarNotificacionAJS(payload);
                            });
                        } catch (Exception e) {
                            Log.e(TAG, "Error en probarNotificacionSimulada", e);
                        }
                    }

                    @JavascriptInterface
                    public boolean tieneBiometriaDisponible() {
                        try {
                            BiometricManager biometricManager = BiometricManager.from(MainActivity.this);
                            int canAuth = biometricManager.canAuthenticate(
                                BiometricManager.Authenticators.BIOMETRIC_STRONG |
                                BiometricManager.Authenticators.BIOMETRIC_WEAK |
                                BiometricManager.Authenticators.DEVICE_CREDENTIAL
                            );
                            return canAuth == BiometricManager.BIOMETRIC_SUCCESS;
                        } catch (Exception e) {
                            Log.w(TAG, "Error comprobando disponibilidad de biometria", e);
                            return false;
                        }
                    }

                    @JavascriptInterface
                    public void autenticarBiometriaNativa() {
                        runOnUiThread(() -> {
                            try {
                                Executor executor = ContextCompat.getMainExecutor(MainActivity.this);
                                BiometricPrompt biometricPrompt = new BiometricPrompt(MainActivity.this, executor,
                                    new BiometricPrompt.AuthenticationCallback() {
                                        @Override
                                        public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                                            super.onAuthenticationError(errorCode, errString);
                                            vibrar(200);
                                            if (getBridge() != null && getBridge().getWebView() != null) {
                                                getBridge().getWebView().post(() -> {
                                                    getBridge().getWebView().evaluateJavascript(
                                                        "if(typeof window.onBiometriaNativaFallida === 'function') window.onBiometriaNativaFallida('" + errString.toString().replace("'", "\\'") + "');", null);
                                                });
                                            }
                                        }

                                        @Override
                                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                                            super.onAuthenticationSucceeded(result);
                                            vibrar(60);
                                            if (getBridge() != null && getBridge().getWebView() != null) {
                                                getBridge().getWebView().post(() -> {
                                                    getBridge().getWebView().evaluateJavascript(
                                                        "if(typeof window.onBiometriaNativaExitosa === 'function') window.onBiometriaNativaExitosa();", null);
                                                });
                                            }
                                        }

                                        @Override
                                        public void onAuthenticationFailed() {
                                            super.onAuthenticationFailed();
                                            vibrar(120);
                                        }
                                    });

                                BiometricPrompt.PromptInfo promptInfo = new BiometricPrompt.PromptInfo.Builder()
                                    .setTitle("Desbloquear NOVYRA")
                                    .setSubtitle("Usa tu huella dactilar o reconocimiento facial")
                                    .setAllowedAuthenticators(
                                        BiometricManager.Authenticators.BIOMETRIC_STRONG |
                                        BiometricManager.Authenticators.BIOMETRIC_WEAK |
                                        BiometricManager.Authenticators.DEVICE_CREDENTIAL
                                    )
                                    .build();

                                biometricPrompt.authenticate(promptInfo);
                            } catch (Exception e) {
                                Log.e(TAG, "Error iniciando BiometricPrompt nativo", e);
                                if (getBridge() != null && getBridge().getWebView() != null) {
                                    getBridge().getWebView().post(() -> {
                                        getBridge().getWebView().evaluateJavascript(
                                            "if(typeof window.onBiometriaNativaFallida === 'function') window.onBiometriaNativaFallida('Error interno');", null);
                                    });
                                }
                            }
                        });
                    }

                    @JavascriptInterface
                    public void setFlagSecure(boolean enabled) {
                        try {
                            SharedPreferences secPrefs = getSharedPreferences(PREFS_SECURITY, Context.MODE_PRIVATE);
                            secPrefs.edit().putBoolean(KEY_FLAG_SECURE, enabled).apply();
                        } catch (Exception e) {
                            Log.w(TAG, "Error guardando preferencia FLAG_SECURE", e);
                        }
                        aplicarFlagSecureEnVentana(enabled);
                    }

                    @JavascriptInterface
                    public boolean getFlagSecure() {
                        try {
                            SharedPreferences secPrefs = getSharedPreferences(PREFS_SECURITY, Context.MODE_PRIVATE);
                            return secPrefs.getBoolean(KEY_FLAG_SECURE, false);
                        } catch (Exception e) {
                            return false;
                        }
                    }

                    @JavascriptInterface
                    public void activarPantallaPrivacidad(boolean activar) {
                        setFlagSecure(activar);
                    }

                    @JavascriptInterface
                    public void limpiarDatosNativos() {
                        try {
                            getSharedPreferences(PREFS_SECURITY, Context.MODE_PRIVATE).edit().clear().commit();
                            getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE).edit().clear().commit();
                            getSharedPreferences("novyra_onboarding_prefs", Context.MODE_PRIVATE).edit().clear().commit();
                            BankNotificationService.limpiarNotificacionesPendientesNativas(MainActivity.this);
                            aplicarFlagSecureEnVentana(false);
                            NOVYRAWidget.forzarActualizacion(MainActivity.this);
                        } catch (Exception e) {
                            Log.w(TAG, "Error limpiando datos nativos en restablecimiento de fábrica", e);
                        }
                    }

                }, "Android");

                jsInterfaceConfigurado = true;
            } catch (Exception e) {
                Log.e(TAG, "Error al registrar addJavascriptInterface", e);
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                enviarEventoVozAJS("permiso", "concedido");
                iniciarSpeechRecognizerNativoDirecto();
            } else {
                enviarEventoVozAJS("permiso", "denegado");
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Permiso de micrófono necesario para dictar gastos 🎙️", Toast.LENGTH_LONG).show());
            }
        }
    }

    @Override
    public void onDestroy() {
        isActivityVisible = false;
        try {
            if (speechRecognizer != null) {
                speechRecognizer.destroy();
                speechRecognizer = null;
            }
        } catch (Exception ignored) {}

        try {
            if (receiverRegistrado) {
                unregisterReceiver(bankNotifReceiver);
                receiverRegistrado = false;
            }
        } catch (Exception e) {
            Log.w(TAG, "Error desregistrando receiver", e);
        }
        super.onDestroy();
    }

    private void manejarOAuthCallback(Intent intent) {
        try {
            if (intent == null) return;
            Uri data = intent.getData();
            if (data == null) return;
            if (!"localhost".equals(data.getHost()) || !"/oauth2callback".equals(data.getPath())) return;

            String fullDataStr = data.getFragment() != null ? data.getFragment() : data.getQuery();
            if (fullDataStr == null) fullDataStr = data.toString();

            if (fullDataStr.contains("access_token") || fullDataStr.contains("code") || fullDataStr.contains("error")) {
                oauthYaProcesado = true;
                setIntent(new Intent());
                final String tokenPayload = fullDataStr;
                runOnUiThread(() -> {
                    try {
                        if (getBridge() != null && getBridge().getWebView() != null) {
                            String js = "if(typeof window.manejarDriveAccessToken === 'function'){ window.manejarDriveAccessToken(" + JSONObject.quote(tokenPayload) + "); }";
                            getBridge().getWebView().evaluateJavascript(js, null);
                        }
                    } catch (Exception ex) {
                        Log.e(TAG, "Error evaluando token OAuth", ex);
                    }
                });
            }
        } catch (Exception e) {
            Log.e(TAG, "Error manejando OAuth callback", e);
        }
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        try {
            setIntent(intent);
            manejarOAuthCallback(intent);
            manejarAccionesWidget(intent);
        } catch (Exception e) {
            Log.e(TAG, "Error en onNewIntent", e);
        }
    }

    private void manejarAccionesWidget(Intent intent) {
        try {
            if (intent == null) return;

            String actionExtra = intent.getStringExtra("WIDGET_ACTION");
            String rawAction = intent.getAction();

            String targetAction = null;
            if ("ACTION_QUICK_EXPENSE".equals(actionExtra) || "com.novyra.app.ACTION_QUICK_EXPENSE".equals(rawAction)) {
                targetAction = "ACTION_QUICK_EXPENSE";
            } else if ("ACTION_OPEN_AI".equals(actionExtra) || "com.novyra.app.ACTION_OPEN_AI".equals(rawAction)) {
                targetAction = "ACTION_OPEN_AI";
            }

            if (targetAction != null) {
                pendingWidgetAction = targetAction;
                ejecutarAccionWidgetPendiente();
            }
        } catch (Exception e) {
            Log.e(TAG, "Error en manejarAccionesWidget", e);
        }
    }

    private void ejecutarAccionWidgetPendiente() {
        runOnUiThread(() -> {
            try {
                if (pendingWidgetAction == null) return;
                if (getBridge() == null || getBridge().getWebView() == null) return;

                final String actionToExecute = pendingWidgetAction;
                String js = "if(typeof window.procesarAccionWidget === 'function'){ window.procesarAccionWidget(" + JSONObject.quote(actionToExecute) + "); }";
                getBridge().getWebView().evaluateJavascript(js, null);
            } catch (Exception ex) {
                Log.e(TAG, "Error ejecutando acción de widget", ex);
            }
        });
    }
}
