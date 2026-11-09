package com.novyra.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Settings;
import android.util.Log;

/**
 * BootReceiver: Restaura la conexión del BankNotificationService tras un reinicio del dispositivo,
 * actualización de la app (MY_PACKAGE_REPLACED) o encendido rápido.
 */
public class BootReceiver extends BroadcastReceiver {

    private static final String TAG = "NOVYRA_BOOT";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;

        String action = intent.getAction();
        Log.d(TAG, "⚡ Broadcast recibido en BootReceiver: " + action);

        if (Intent.ACTION_BOOT_COMPLETED.equals(action) ||
            Intent.ACTION_MY_PACKAGE_REPLACED.equals(action) ||
            "android.intent.action.QUICKBOOT_POWERON".equals(action) ||
            "com.htc.intent.action.QUICKBOOT_POWERON".equals(action)) {

            try {
                // Verificar si el usuario ha concedido acceso a notificaciones a NOVYRA
                String listeners = Settings.Secure.getString(context.getContentResolver(), "enabled_notification_listeners");
                String pkgName = context.getPackageName();
                boolean permisoActivo = (listeners != null && listeners.contains(pkgName));

                Log.d(TAG, "Estado de permiso NotificationListener: " + permisoActivo);

                if (permisoActivo) {
                    // Forzar reconexión mediante Component State Toggle + requestRebind
                    BankNotificationService.reconectarYRebind(context);

                    // Intentar iniciar el servicio explícitamente para asegurar ciclo de vida STICKY
                    try {
                        Intent serviceIntent = new Intent(context, BankNotificationService.class);
                        context.startService(serviceIntent);
                    } catch (Exception ex) {
                        Log.w(TAG, "startService en background (restringido en Android 8+, normal): " + ex.getMessage());
                    }
                }
            } catch (Exception e) {
                Log.e(TAG, "Error restaurando BankNotificationService en BootReceiver", e);
            }
        }
    }
}
