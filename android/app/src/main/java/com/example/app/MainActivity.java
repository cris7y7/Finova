package com.novyra.app;

import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends BridgeActivity {

    private boolean oauthYaProcesado = false;

    private final BroadcastReceiver bankNotifReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (intent == null || !BankNotificationService.ACTION_BANK_NOTIFICATION.equals(intent.getAction())) return;
            String payload = intent.getStringExtra("payload");
            if (payload != null && getBridge() != null && getBridge().getWebView() != null) {
                enviarNotificacionAJS(payload);
            }
        }
    };

    private void enviarNotificacionAJS(String payload) {
        try {
            String js = "if(typeof window.recibirNotificacionBancariaNativa === 'function'){ window.recibirNotificacionBancariaNativa(" + JSONObject.quote(payload) + "); }";
            getBridge().getWebView().post(() -> getBridge().getWebView().evaluateJavascript(js, null));
        } catch (Exception e) {
            Log.e("NOVYRA", "Error al enviar notificación bancaria a JS", e);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        manejarOAuthCallback(getIntent());

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(bankNotifReceiver, new IntentFilter(BankNotificationService.ACTION_BANK_NOTIFICATION), Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(bankNotifReceiver, new IntentFilter(BankNotificationService.ACTION_BANK_NOTIFICATION));
        }

        // Interfaz JS ↔ Android Nativa
        getBridge().getWebView().addJavascriptInterface(new Object() {
            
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
                    e.printStackTrace();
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
                        Log.e("NOVYRA", "No se pudieron abrir los ajustes", ex);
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
                    Log.w("NOVYRA", "Vibración no soportada", e);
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
                    Log.e("NOVYRA", "Error al abrir app de banco: " + pkgName, e);
                }
            }

        }, "Android");
    }

    @Override
    public void onDestroy() {
        try {
            unregisterReceiver(bankNotifReceiver);
        } catch (Exception e) {}
        super.onDestroy();
    }

    private void manejarOAuthCallback(Intent intent) {
        if (intent == null) return;
        Uri data = intent.getData();
        if (data == null) return;
        if (!"localhost".equals(data.getHost()) || !"/oauth2callback".equals(data.getPath())) return;
        if (oauthYaProcesado) return;

        String fragment = data.getFragment();
        if (fragment != null && fragment.contains("access_token")) {
            oauthYaProcesado = true;
            setIntent(new Intent());
            getBridge().getWebView().post(() -> {
                String js = "if(typeof window.manejarDriveAccessToken === 'function'){ window.manejarDriveAccessToken(" + JSONObject.quote(fragment) + "); }";
                getBridge().getWebView().evaluateJavascript(js, null);
            });
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        manejarOAuthCallback(intent);
    }
}
