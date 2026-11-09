package com.novyra.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.widget.RemoteViews;

public class NOVYRAWidget extends AppWidgetProvider {

    public static final String ACTION_UPDATE = "com.novyra.app.UPDATE_WIDGET";
    public static final String ACTION_QUICK_EXPENSE = "com.novyra.app.ACTION_QUICK_EXPENSE";
    public static final String ACTION_OPEN_AI = "com.novyra.app.ACTION_OPEN_AI";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void forzarActualizacion(Context context) {
        try {
            AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
            android.content.ComponentName thisWidget = new android.content.ComponentName(context, NOVYRAWidget.class);
            int[] allWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget);
            for (int widgetId : allWidgetIds) {
                updateAppWidget(context, appWidgetManager, widgetId);
            }
        } catch (Exception e) {
            android.util.Log.e("NOVYRA_WIDGET", "Error al forzar actualización: " + e.getMessage());
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent != null && ACTION_UPDATE.equals(intent.getAction())) {
            forzarActualizacion(context);
        }
    }

    static void updateAppWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.novyra_widget);

        try {
            String monedaVal   = leerWidget(context, "widget_moneda");
            if (monedaVal == null) monedaVal = "COP";

            String dispRealStr = leerWidget(context, "widget_disponibleReal");
            String totalMesStr = leerWidget(context, "widget_totalMes");
            String totalHoyStr = leerWidget(context, "widget_totalHoy");
            String rachaStr    = leerWidget(context, "widget_racha");
            String limiteStr   = leerWidget(context, "widget_limite");

            double dispReal    = dispRealStr != null ? Double.parseDouble(dispRealStr) : 0;
            double totalMes    = totalMesStr != null ? Double.parseDouble(totalMesStr) : 0;
            double totalHoy    = totalHoyStr != null ? Double.parseDouble(totalHoyStr) : 0;
            int    racha       = rachaStr    != null ? Integer.parseInt(rachaStr)       : 0;
            double limiteDiario= limiteStr   != null ? Double.parseDouble(limiteStr)    : 0;

            double montoPrincipal = (dispReal > 0) ? dispReal : totalMes;
            views.setTextViewText(R.id.widget_total_mes, formatearMonto(montoPrincipal, monedaVal));
            views.setTextViewText(R.id.widget_racha, racha + "d");

            if (limiteDiario > 0) {
                int pct = (int)((totalHoy / limiteDiario) * 100);
                views.setTextViewText(R.id.widget_limite, "Límite: " + formatearMonto(totalHoy, monedaVal) + " (" + pct + "%)");
                int color;
                if (pct >= 100)     color = Color.parseColor("#f87171");
                else if (pct >= 80) color = Color.parseColor("#fbbf24");
                else                color = Color.parseColor("#94a3b8");
                views.setTextColor(R.id.widget_limite, color);
            } else {
                views.setTextViewText(R.id.widget_limite, "Límite: —");
                views.setTextColor(R.id.widget_limite, Color.parseColor("#94a3b8"));
            }

        } catch (Exception e) {
            android.util.Log.e("NOVYRA_WIDGET", "Error actualizando datos de vista: " + e.getMessage());
            try {
                views.setTextViewText(R.id.widget_total_mes, "$ 0");
                views.setTextViewText(R.id.widget_limite, "Límite: —");
                views.setTextViewText(R.id.widget_racha, "0d");
            } catch (Exception ignored) {}
        }

        try {
            // Tap en la tarjeta abre la app principal
            Intent openAppIntent = new Intent(context, MainActivity.class);
            openAppIntent.setAction(Intent.ACTION_MAIN);
            openAppIntent.addCategory(Intent.CATEGORY_LAUNCHER);
            openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            PendingIntent pOpenApp = PendingIntent.getActivity(context, 100, openAppIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_container, pOpenApp);

            // Tap en botón Voz: abre QuickExpenseActivity con auto-escucha instantánea
            Intent voiceExpenseIntent = new Intent(context, QuickExpenseActivity.class);
            voiceExpenseIntent.setAction(ACTION_QUICK_EXPENSE);
            voiceExpenseIntent.putExtra("startVoice", true);
            voiceExpenseIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            PendingIntent pVoiceExpense = PendingIntent.getActivity(context, 103, voiceExpenseIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_btn_voice, pVoiceExpense);

            // Tap en botón Gasto: abre QuickExpenseActivity con teclado y chips táctiles
            Intent quickExpenseIntent = new Intent(context, QuickExpenseActivity.class);
            quickExpenseIntent.setAction(ACTION_QUICK_EXPENSE);
            quickExpenseIntent.putExtra("startVoice", false);
            quickExpenseIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            PendingIntent pQuickExpense = PendingIntent.getActivity(context, 101, quickExpenseIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_btn_quick_expense, pQuickExpense);

            // Tap en botón IA Asesor con Action explícita y flags SINGLE_TOP
            Intent aiIntent = new Intent(context, MainActivity.class);
            aiIntent.setAction(ACTION_OPEN_AI);
            aiIntent.putExtra("WIDGET_ACTION", "ACTION_OPEN_AI");
            aiIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pAi = PendingIntent.getActivity(context, 102, aiIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_btn_ai, pAi);
        } catch (Exception e) {
            android.util.Log.e("NOVYRA_WIDGET", "Error configurando pending intents: " + e.getMessage());
        }

        try {
            appWidgetManager.updateAppWidget(appWidgetId, views);
        } catch (Exception e) {
            android.util.Log.e("NOVYRA_WIDGET", "Error inflando RemoteViews final: " + e.getMessage());
        }
    }

    private static String leerWidget(Context context, String key) {
        try {
            SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            return prefs.getString(key, null);
        } catch (Exception e) {
            return null;
        }
    }

    private static String formatearMonto(double monto, String moneda) {
        try {
            java.text.DecimalFormatSymbols symbols = new java.text.DecimalFormatSymbols();
            symbols.setGroupingSeparator('.');
            symbols.setDecimalSeparator(',');
            java.text.DecimalFormat df = new java.text.DecimalFormat("#,##0", symbols);
            String simbolo = (moneda != null && moneda.equals("USD")) ? "USD$" : "$";
            return simbolo + " " + df.format((long)Math.round(monto));
        } catch (Exception e) {
            return "$ " + (long)monto;
        }
    }
}
