package com.novyra.app;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;

public class BankNotificationService extends NotificationListenerService {

    private static final String TAG = "BankNotifService";
    public static final String ACTION_BANK_NOTIFICATION = "com.novyra.app.BANK_NOTIFICATION";
    public static List<String> pendingNotifications = new ArrayList<>();

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;
        String packageName = sbn.getPackageName();
        if (packageName == null) return;

        // Ignorar notificaciones generadas por la propia app NOVYRA
        if (packageName.equals(getPackageName())) return;

        String pkgLower = packageName.toLowerCase();

        // Lista universal de paquetes bancarios y billeteras internacionales (LatAm, USA, Europa)
        boolean isBankApp = pkgLower.contains("nequi") ||
                            pkgLower.contains("bancolombia") ||
                            pkgLower.contains("daviplata") ||
                            pkgLower.contains("nu.production") ||
                            pkgLower.contains("nubank") ||
                            pkgLower.contains("bbva") ||
                            pkgLower.contains("mercadopago") ||
                            pkgLower.contains("lulobank") ||
                            pkgLower.contains("rappipay") ||
                            pkgLower.contains("falabella") ||
                            pkgLower.contains("santander") ||
                            pkgLower.contains("scotiabank") ||
                            pkgLower.contains("davivienda") ||
                            pkgLower.contains("banorte") ||
                            pkgLower.contains("banamex") ||
                            pkgLower.contains("citibanamex") ||
                            pkgLower.contains("hsbc") ||
                            pkgLower.contains("chase") ||
                            pkgLower.contains("wellsfargo") ||
                            pkgLower.contains("citi") ||
                            pkgLower.contains("capitalone") ||
                            pkgLower.contains("revolut") ||
                            pkgLower.contains("n26") ||
                            pkgLower.contains("wise") ||
                            pkgLower.contains("itau") ||
                            pkgLower.contains("bcp") ||
                            pkgLower.contains("interbank") ||
                            pkgLower.contains("bank") ||
                            pkgLower.contains("banco") ||
                            pkgLower.contains("wallet");

        Bundle extras = sbn.getNotification().extras;
        if (extras == null) return;

        CharSequence titleCS = extras.getCharSequence("android.title");
        CharSequence textCS = extras.getCharSequence("android.text");

        String title = titleCS != null ? titleCS.toString() : "";
        String text = textCS != null ? textCS.toString() : "";

        String combined = (title + " " + text).toLowerCase();

        // Filtro flexible por palabras clave financieras internacionales (Español + Inglés + Monedas)
        boolean hasFinancialKeyword = combined.contains("nequi") ||
                                      combined.contains("bancolombia") ||
                                      combined.contains("daviplata") ||
                                      combined.contains("compra") ||
                                      combined.contains("pago") ||
                                      combined.contains("transferencia") ||
                                      combined.contains("transaccion") ||
                                      combined.contains("transacción") ||
                                      combined.contains("enviaste") ||
                                      combined.contains("retiro") ||
                                      combined.contains("cargo") ||
                                      combined.contains("aprobada") ||
                                      combined.contains("aprobado") ||
                                      combined.contains("purchase") ||
                                      combined.contains("spent") ||
                                      combined.contains("paid") ||
                                      combined.contains("charged") ||
                                      combined.contains("withdrawal") ||
                                      combined.contains("approved") ||
                                      combined.contains("$") ||
                                      combined.contains("usd") ||
                                      combined.contains("eur") ||
                                      combined.contains("mxn") ||
                                      combined.contains("cop");

        if (isBankApp || hasFinancialKeyword) {
            try {
                JSONObject json = new JSONObject();
                json.put("packageName", packageName);
                json.put("title", title);
                json.put("text", text);
                json.put("timestamp", System.currentTimeMillis());

                String payload = json.toString();
                pendingNotifications.add(payload);

                if (pendingNotifications.size() > 30) {
                    pendingNotifications.remove(0);
                }

                // Disparar pulsación de vibración háptica rápida
                vibrarRespuestaHaptica();

                Intent intent = new Intent(ACTION_BANK_NOTIFICATION);
                intent.putExtra("payload", payload);
                sendBroadcast(intent);

                Log.d(TAG, "Notificación bancaria capturada: " + payload);
            } catch (Exception e) {
                Log.e(TAG, "Error procesando notificación bancaria", e);
            }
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

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        // No-op
    }
}
