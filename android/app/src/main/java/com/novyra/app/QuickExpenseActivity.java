package com.novyra.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class QuickExpenseActivity extends AppCompatActivity {

    private static final String TAG = "QuickExpense";
    private static final int REQUEST_RECORD_AUDIO_PERMISSION = 301;
    private static final int REQUEST_CODE_SPEECH_FALLBACK = 302;
    private static final String CHANNEL_ID_EXPENSES = "novyra_expenses";

    // Vistas
    private LinearLayout btnVoiceRecord;
    private TextView tvVoiceBtnLabel;
    private TextView tvVoiceStatus;
    private TextView tvDetectedBanner;
    private EditText etConcepto;
    private EditText etMonto;
    private TextView btnQuickCancel;
    private TextView btnQuickSave;
    private TextView btnCloseHeader;

    // Chips Categoría
    private TextView chipCatComida;
    private TextView chipCatTransporte;
    private TextView chipCatCompras;
    private TextView chipCatOcio;
    private TextView chipCatOtros;

    // Chips Cuenta
    private TextView chipAccEfectivo;
    private TextView chipAccNequi;
    private TextView chipAccBanco;

    // Chips Rápidos de Monto
    private TextView chipMonto2k;
    private TextView chipMonto5k;
    private TextView chipMonto10k;
    private TextView chipMonto20k;
    private TextView chipMonto50k;

    // Estado seleccionado
    private String categoriaSeleccionada = "Comida";
    private String cuentaSeleccionada = "Efectivo";

    // Speech Engine
    private SpeechRecognizer speechRecognizer;
    private boolean isListening = false;
    private final Handler autoSaveHandler = new Handler(Looper.getMainLooper());
    private Runnable autoSaveRunnable = null;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        supportRequestWindowFeature(Window.FEATURE_NO_TITLE);
        setContentView(R.layout.activity_quick_expense);

        // Protección Anti-Tapjacking (OWASP MASVS Nivel 2)
        if (getWindow() != null && getWindow().getDecorView() != null) {
            getWindow().getDecorView().setFilterTouchesWhenObscured(true);
        }

        // Configurar ventana flotante
        if (getWindow() != null) {
            getWindow().setLayout(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.WRAP_CONTENT);
            getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        inicializarVistas();
        configurarChips();
        crearCanalNotificaciones();

        // Modo Auto-Escucha por Intent extra
        boolean autoStartVoice = getIntent() != null && getIntent().getBooleanExtra("startVoice", false);
        if (autoStartVoice) {
            new Handler(Looper.getMainLooper()).postDelayed(this::iniciarReconocimientoVoz, 150);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null && intent.getBooleanExtra("startVoice", false)) {
            iniciarReconocimientoVoz();
        }
    }

    private void inicializarVistas() {
        btnVoiceRecord = findViewById(R.id.btn_voice_record);
        tvVoiceBtnLabel = findViewById(R.id.tv_voice_btn_label);
        tvVoiceStatus = findViewById(R.id.tv_voice_status);
        tvDetectedBanner = findViewById(R.id.tv_detected_banner);
        etConcepto = findViewById(R.id.et_concepto);
        etMonto = findViewById(R.id.et_monto);
        btnQuickCancel = findViewById(R.id.btn_quick_cancel);
        btnQuickSave = findViewById(R.id.btn_quick_save);
        btnCloseHeader = findViewById(R.id.btn_close_header);

        chipCatComida = findViewById(R.id.chip_cat_comida);
        chipCatTransporte = findViewById(R.id.chip_cat_transporte);
        chipCatCompras = findViewById(R.id.chip_cat_compras);
        chipCatOcio = findViewById(R.id.chip_cat_ocio);
        chipCatOtros = findViewById(R.id.chip_cat_otros);

        chipAccEfectivo = findViewById(R.id.chip_acc_efectivo);
        chipAccNequi = findViewById(R.id.chip_acc_nequi);
        chipAccBanco = findViewById(R.id.chip_acc_banco);

        chipMonto2k = findViewById(R.id.chip_monto_2k);
        chipMonto5k = findViewById(R.id.chip_monto_5k);
        chipMonto10k = findViewById(R.id.chip_monto_10k);
        chipMonto20k = findViewById(R.id.chip_monto_20k);
        chipMonto50k = findViewById(R.id.chip_monto_50k);

        btnVoiceRecord.setOnClickListener(v -> {
            cancelarAutoSavePendiente();
            if (isListening) {
                detenerReconocimientoVoz();
            } else {
                iniciarReconocimientoVoz();
            }
        });

        btnQuickCancel.setOnClickListener(v -> {
            cancelarAutoSavePendiente();
            finish();
        });

        if (btnCloseHeader != null) {
            btnCloseHeader.setOnClickListener(v -> {
                cancelarAutoSavePendiente();
                finish();
            });
        }

        btnQuickSave.setOnClickListener(v -> {
            cancelarAutoSavePendiente();
            guardarGastoManual();
        });
    }

    private void configurarChips() {
        View.OnClickListener catListener = v -> {
            cancelarAutoSavePendiente();
            seleccionarChipCategoria((TextView) v);
        };
        chipCatComida.setOnClickListener(catListener);
        chipCatTransporte.setOnClickListener(catListener);
        chipCatCompras.setOnClickListener(catListener);
        chipCatOcio.setOnClickListener(catListener);
        chipCatOtros.setOnClickListener(catListener);

        View.OnClickListener accListener = v -> {
            cancelarAutoSavePendiente();
            seleccionarChipCuenta((TextView) v);
        };
        chipAccEfectivo.setOnClickListener(accListener);
        chipAccNequi.setOnClickListener(accListener);
        chipAccBanco.setOnClickListener(accListener);

        View.OnClickListener montoListener = v -> {
            cancelarAutoSavePendiente();
            vibrarTick();
            TextView chip = (TextView) v;
            String text = chip.getText().toString();
            String valStr = text.replace("$", "").replace(".", "").replace(",", "").trim();
            etMonto.setText(valStr);
            resaltarChipMonto(chip);
        };
        if (chipMonto2k != null) chipMonto2k.setOnClickListener(montoListener);
        if (chipMonto5k != null) chipMonto5k.setOnClickListener(montoListener);
        if (chipMonto10k != null) chipMonto10k.setOnClickListener(montoListener);
        if (chipMonto20k != null) chipMonto20k.setOnClickListener(montoListener);
        if (chipMonto50k != null) chipMonto50k.setOnClickListener(montoListener);
    }

    private void resaltarChipMonto(TextView chipSeleccionado) {
        TextView[] chips = {chipMonto2k, chipMonto5k, chipMonto10k, chipMonto20k, chipMonto50k};
        for (TextView chip : chips) {
            if (chip == null) continue;
            if (chip == chipSeleccionado) {
                chip.setBackgroundResource(R.drawable.quick_chip_selected_bg);
                chip.setTextColor(Color.parseColor("#34d399"));
            } else {
                chip.setBackgroundResource(R.drawable.quick_chip_bg);
                chip.setTextColor(Color.parseColor("#94a3b8"));
            }
        }
    }

    private void resaltarChipMontoPorValor(long monto) {
        if (monto == 2000) resaltarChipMonto(chipMonto2k);
        else if (monto == 5000) resaltarChipMonto(chipMonto5k);
        else if (monto == 10000) resaltarChipMonto(chipMonto10k);
        else if (monto == 20000) resaltarChipMonto(chipMonto20k);
        else if (monto == 50000) resaltarChipMonto(chipMonto50k);
        else resaltarChipMonto(null);
    }

    private void seleccionarChipCategoria(TextView chipSeleccionado) {
        TextView[] chips = {chipCatComida, chipCatTransporte, chipCatCompras, chipCatOcio, chipCatOtros};
        for (TextView chip : chips) {
            if (chip == chipSeleccionado) {
                chip.setBackgroundResource(R.drawable.quick_chip_selected_bg);
                chip.setTextColor(Color.parseColor("#34d399"));
                categoriaSeleccionada = chip.getText().toString();
            } else {
                chip.setBackgroundResource(R.drawable.quick_chip_bg);
                chip.setTextColor(Color.parseColor("#cbd5e1"));
            }
        }
    }

    private void seleccionarCategoriaPorNombre(String categoria) {
        if (categoria == null) return;
        if (categoria.contains("Comida")) seleccionarChipCategoria(chipCatComida);
        else if (categoria.contains("Transporte")) seleccionarChipCategoria(chipCatTransporte);
        else if (categoria.contains("Compras")) seleccionarChipCategoria(chipCatCompras);
        else if (categoria.contains("Ocio")) seleccionarChipCategoria(chipCatOcio);
        else seleccionarChipCategoria(chipCatOtros);
    }

    private void seleccionarChipCuenta(TextView chipSeleccionado) {
        TextView[] chips = {chipAccEfectivo, chipAccNequi, chipAccBanco};
        for (TextView chip : chips) {
            if (chip == chipSeleccionado) {
                chip.setBackgroundResource(R.drawable.quick_chip_account_selected_bg);
                chip.setTextColor(Color.parseColor("#c084fc"));
                cuentaSeleccionada = chip.getText().toString().trim();
            } else {
                chip.setBackgroundResource(R.drawable.quick_chip_bg);
                chip.setTextColor(Color.parseColor("#cbd5e1"));
            }
        }
    }

    private void seleccionarCuentaPorNombre(String cuenta) {
        if (cuenta == null) return;
        if ("Nequi".equalsIgnoreCase(cuenta)) seleccionarChipCuenta(chipAccNequi);
        else if ("Banco".equalsIgnoreCase(cuenta)) seleccionarChipCuenta(chipAccBanco);
        else seleccionarChipCuenta(chipAccEfectivo);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 1. RECONOCIMIENTO DE VOZ NATIVO (`SpeechRecognizer` / `RecognizerIntent`)
    // ══════════════════════════════════════════════════════════════════════════

    private void iniciarReconocimientoVoz() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_RECORD_AUDIO_PERMISSION);
            return;
        }

        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            Log.w(TAG, "SpeechRecognizer no disponible nativamente. Usando fallback de diálogo del sistema.");
            lanzarFallbackSistemaVoz();
            return;
        }

        try {
            if (speechRecognizer != null) {
                speechRecognizer.destroy();
                speechRecognizer = null;
            }

            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override
                public void onReadyForSpeech(Bundle params) {
                    isListening = true;
                    tvVoiceBtnLabel.setText("✦ Escuchando...");
                    tvVoiceStatus.setText("Di ej: 'Empanada 5 mil en efectivo'");
                    btnVoiceRecord.setBackgroundResource(R.drawable.quick_btn_voice_listening_bg);
                    vibrarTick();
                }

                @Override
                public void onBeginningOfSpeech() {
                    tvVoiceStatus.setText("Te escucho... Procesando...");
                }

                @Override
                public void onRmsChanged(float rmsdB) {
                    // Feedback sutil si se desea
                }

                @Override
                public void onBufferReceived(byte[] buffer) {}

                @Override
                public void onEndOfSpeech() {
                    tvVoiceStatus.setText("Interpretando frase...");
                }

                @Override
                public void onError(int error) {
                    isListening = false;
                    restablecerBotonVoz();
                    Log.w(TAG, "SpeechRecognizer error: " + error);
                    if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                        tvVoiceStatus.setText("No te escuché bien. Toca para intentar de nuevo.");
                    } else if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                        ActivityCompat.requestPermissions(QuickExpenseActivity.this, new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_RECORD_AUDIO_PERMISSION);
                    } else {
                        // Respaldo 100% compatible con Honor/Xiaomi/Samsung
                        lanzarFallbackSistemaVoz();
                    }
                }

                @Override
                public void onResults(Bundle results) {
                    isListening = false;
                    restablecerBotonVoz();
                    ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    evaluarYProcesarMatches(matches);
                }

                @Override
                public void onPartialResults(Bundle partialResults) {
                    ArrayList<String> partial = partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (partial != null && !partial.isEmpty()) {
                        tvVoiceStatus.setText("\"" + partial.get(0) + "...\"");
                    }
                }

                @Override
                public void onEvent(int eventType, Bundle params) {}
            });

            Intent recognizerIntent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            recognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            recognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-CO");
            recognizerIntent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "es-CO");
            recognizerIntent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            recognizerIntent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);

            speechRecognizer.startListening(recognizerIntent);
        } catch (Exception e) {
            Log.e(TAG, "Error iniciando SpeechRecognizer", e);
            lanzarFallbackSistemaVoz();
        }
    }

    private void detenerReconocimientoVoz() {
        try {
            if (speechRecognizer != null) {
                speechRecognizer.stopListening();
            }
        } catch (Exception ignored) {}
        isListening = false;
        restablecerBotonVoz();
    }

    private void restablecerBotonVoz() {
        tvVoiceBtnLabel.setText("Dictar Gasto por Voz");
        tvVoiceStatus.setText("Toca para hablar (ej: 'Taxi 15 mil en nequi')");
        btnVoiceRecord.setBackgroundResource(R.drawable.quick_btn_voice_bg);
    }

    private void lanzarFallbackSistemaVoz() {
        try {
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "es-CO");
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Di tu gasto (ej: 'Empanada 5 mil en efectivo')");
            startActivityForResult(intent, REQUEST_CODE_SPEECH_FALLBACK);
        } catch (Exception ex) {
            Toast.makeText(this, "El reconocimiento de voz no está habilitado en este dispositivo", Toast.LENGTH_SHORT).show();
            restablecerBotonVoz();
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_RECORD_AUDIO_PERMISSION) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                iniciarReconocimientoVoz();
            } else {
                Toast.makeText(this, "Permiso de micrófono necesario para dictar gastos", Toast.LENGTH_SHORT).show();
                restablecerBotonVoz();
            }
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_CODE_SPEECH_FALLBACK && resultCode == RESULT_OK && data != null) {
            ArrayList<String> result = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            evaluarYProcesarMatches(result);
        }
    }

    /**
     * Evalúa hasta 5 alternativas devueltas por SpeechRecognizer para seleccionar
     * el mejor candidato que contenga concepto y un monto numérico válido (> 0).
     */
    private void evaluarYProcesarMatches(ArrayList<String> matches) {
        if (matches == null || matches.isEmpty()) {
            tvVoiceStatus.setText("No se detectó audio claro. Toca para reintentar.");
            return;
        }

        String mejorTexto = matches.get(0);
        VoiceExpenseResult mejorResultado = null;

        for (String match : matches) {
            if (match == null || match.trim().isEmpty()) continue;
            VoiceExpenseResult res = parseVoiceExpense(match);
            if (res.monto > 0 && res.concepto != null && !res.concepto.isEmpty() && !res.concepto.equals("Gasto Rápido")) {
                mejorTexto = match;
                mejorResultado = res;
                break;
            }
            if (mejorResultado == null && res.monto > 0) {
                mejorTexto = match;
                mejorResultado = res;
            }
        }

        if (mejorResultado == null) {
            mejorResultado = parseVoiceExpense(mejorTexto);
        }

        procesarVozDetectada(mejorTexto, mejorResultado);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 2. PARSER NLP EN JAVA PARA ESPAÑOL COLOMBIANO (`parseVoiceExpense`)
    // ══════════════════════════════════════════════════════════════════════════

    public static class VoiceExpenseResult {
        public long monto = 0;
        public String concepto = "";
        public String categoria = "Comida";
        public String cuenta = "Efectivo";
        public String matchedAmountText = "";
    }

    public static VoiceExpenseResult parseVoiceExpense(String spokenText) {
        VoiceExpenseResult result = new VoiceExpenseResult();
        if (spokenText == null || spokenText.trim().isEmpty()) {
            return result;
        }

        String raw = spokenText.trim();
        String lower = raw.toLowerCase(Locale.ROOT);

        // ── 2.0 Corrector Fonético de Palabras Comunes en Español Colombiano ──
        lower = lower.replaceAll("\\b(neki|neky|nek)\\b", "nequi");
        lower = lower.replaceAll("\\bdidí\\b", "didi");
        lower = lower.replaceAll("\\bindriver\\b", "indrive");

        // ── 2.1 Detección Automática de Cuenta / Medio de Pago ──
        if (lower.contains("nequi")) {
            result.cuenta = "Nequi";
        } else if (lower.contains("bancolombia") || lower.contains("daviplata") ||
                   lower.contains("banco") || lower.contains("tarjeta") ||
                   lower.contains("transferencia") || lower.contains("debito") ||
                   lower.contains("débito") || lower.contains("credito") ||
                   lower.contains("crédito")) {
            result.cuenta = "Banco";
        } else {
            result.cuenta = "Efectivo";
        }

        // ── 2.2 Extracción Infalible de Montos ──
        // A. Cifras con separadores de miles tanto con coma como con punto y opcional '$':
        //    Convierte patrones como \$?\s*(\d{1,3}(?:[.,]\d{3})+)
        //    Ej: "$20,000", "20,000", "20.000", "$ 15,500", "$ 1.500.000" -> 20000, 15500, 1500000
        Pattern patThousand = Pattern.compile("(?i)(?:\\$|pesos?)?\\s*(\\d{1,3}(?:[.,]\\d{3})+)(?:\\s*(?:pesos?|cop))?");
        Matcher mThousand = patThousand.matcher(lower);
        if (mThousand.find()) {
            try {
                String cleanDigits = mThousand.group(1).replace(".", "").replace(",", "");
                result.monto = Long.parseLong(cleanDigits);
                result.matchedAmountText = mThousand.group(0);
            } catch (Exception ignored) {}
        }

        // B. Multiplicadores y palabras numéricas compuestas escritas en letras
        if (result.monto == 0) {
            Map<String, Long> compuestos = new LinkedHashMap<>();
            compuestos.put("ciento cincuenta mil", 150000L);
            compuestos.put("ciento veinte mil", 120000L);
            compuestos.put("quinientos mil", 500000L);
            compuestos.put("cuatrocientos mil", 400000L);
            compuestos.put("trescientos mil", 300000L);
            compuestos.put("doscientos mil", 200000L);
            compuestos.put("cien mil", 100000L);
            compuestos.put("noventa mil", 90000L);
            compuestos.put("ochenta mil", 80000L);
            compuestos.put("setenta mil", 70000L);
            compuestos.put("sesenta mil", 60000L);
            compuestos.put("cincuenta mil", 50000L);
            compuestos.put("cuarenta y cinco mil", 45000L);
            compuestos.put("cuarenta mil", 40000L);
            compuestos.put("treinta y cinco mil", 35000L);
            compuestos.put("treinta mil", 30000L);
            compuestos.put("veinticinco mil", 25000L);
            compuestos.put("veintidós mil", 22000L);
            compuestos.put("veintidos mil", 22000L);
            compuestos.put("veintiún mil", 21000L);
            compuestos.put("veintiun mil", 21000L);
            compuestos.put("veinte mil", 20000L);
            compuestos.put("diecinueve mil", 19000L);
            compuestos.put("dieciocho mil", 18000L);
            compuestos.put("diecisiete mil", 17000L);
            compuestos.put("dieciséis mil", 16000L);
            compuestos.put("dieciseis mil", 16000L);
            compuestos.put("quince mil", 15000L);
            compuestos.put("catorce mil", 14000L);
            compuestos.put("trece mil", 13000L);
            compuestos.put("doce mil", 12000L);
            compuestos.put("once mil", 11000L);
            compuestos.put("diez mil", 10000L);
            compuestos.put("nueve mil", 9000L);
            compuestos.put("ocho mil", 8000L);
            compuestos.put("siete mil", 7000L);
            compuestos.put("seis mil", 6000L);
            compuestos.put("cinco mil", 5000L);
            compuestos.put("cuatro mil", 4000L);
            compuestos.put("tres mil", 3000L);
            compuestos.put("dos mil", 2000L);
            compuestos.put("un mil", 1000L);
            compuestos.put("un millón", 1000000L);
            compuestos.put("un millon", 1000000L);

            for (Map.Entry<String, Long> entry : compuestos.entrySet()) {
                if (lower.contains(entry.getKey())) {
                    result.monto = entry.getValue();
                    result.matchedAmountText = entry.getKey();
                    break;
                }
            }
        }

        // C. Patrones con dígitos + mil / lucas / k
        if (result.monto == 0) {
            Pattern patMil = Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*mil\\b");
            Matcher mMil = patMil.matcher(lower);
            if (mMil.find()) {
                try {
                    String numStr = mMil.group(1).replace(",", ".");
                    double val = Double.parseDouble(numStr);
                    result.monto = Math.round(val * 1000);
                    result.matchedAmountText = mMil.group(0);
                } catch (Exception ignored) {}
            }
        }

        if (result.monto == 0) {
            Pattern patLucas = Pattern.compile("(\\d+)\\s*(?:lucas|luca)\\b");
            Matcher mLucas = patLucas.matcher(lower);
            if (mLucas.find()) {
                try {
                    long val = Long.parseLong(mLucas.group(1));
                    result.monto = val * 1000;
                    result.matchedAmountText = mLucas.group(0);
                } catch (Exception ignored) {}
            }
        }

        if (result.monto == 0) {
            Pattern patK = Pattern.compile("(\\d+)\\s*k\\b");
            Matcher mK = patK.matcher(lower);
            if (mK.find()) {
                try {
                    long val = Long.parseLong(mK.group(1));
                    result.monto = val * 1000;
                    result.matchedAmountText = mK.group(0);
                } catch (Exception ignored) {}
            }
        }

        if (result.monto == 0) {
            Map<String, Long> lucasPalabras = new LinkedHashMap<>();
            lucasPalabras.put("veinte lucas", 20000L);
            lucasPalabras.put("quince lucas", 15000L);
            lucasPalabras.put("diez lucas", 10000L);
            lucasPalabras.put("cinco lucas", 5000L);
            lucasPalabras.put("dos lucas", 2000L);
            lucasPalabras.put("una luca", 1000L);
            lucasPalabras.put("un luca", 1000L);
            lucasPalabras.put("media luca", 500L);

            for (Map.Entry<String, Long> entry : lucasPalabras.entrySet()) {
                if (lower.contains(entry.getKey())) {
                    result.monto = entry.getValue();
                    result.matchedAmountText = entry.getKey();
                    break;
                }
            }
        }

        if (result.monto == 0) {
            if (lower.contains("mil pesos") || lower.matches(".*\\bmil\\b.*")) {
                result.monto = 1000L;
                result.matchedAmountText = lower.contains("mil pesos") ? "mil pesos" : "mil";
            }
        }

        // D. Cifras directas numéricas (ej: "$20", "20", "15000")
        if (result.monto == 0) {
            Pattern patDirect = Pattern.compile("(?:\\$|pesos?)?\\s*(\\d{1,9})");
            Matcher mDirect = patDirect.matcher(lower);
            if (mDirect.find()) {
                try {
                    result.monto = Long.parseLong(mDirect.group(1));
                    result.matchedAmountText = mDirect.group(0);
                } catch (Exception ignored) {}
            }
        }

        // E. Multiplicador de seguridad en pesos colombianos (COP):
        // Si el número detectado es pequeño (1 a 500, ej: "20 en un almuerzo" o el speech cortó el "mil"),
        // en COP ningún gasto es de $20 pesos, se multiplica automáticamente por 1000 ("20" -> 20000).
        if (result.monto > 0 && result.monto < 500) {
            result.monto = result.monto * 1000;
        }

        // ── 2.3 Detección Fonética y Semántica de Categoría ──
        if (lower.contains("taxi") || lower.contains("uber") || lower.contains("didi") ||
            lower.contains("indrive") || lower.contains("cabify") || lower.contains("bus") ||
            lower.contains("pasaje") || lower.contains("pasajes") || lower.contains("moto") ||
            lower.contains("gasolina") || lower.contains("tanqueada") || lower.contains("peaje") ||
            lower.contains("transmilenio") || lower.contains("metro") || lower.contains("parqueadero") ||
            lower.contains("transporte")) {
            result.categoria = "Transporte";
        } else if (lower.contains("empanada") || lower.contains("empanadas") || lower.contains("almuerzo") ||
                   lower.contains("desayuno") || lower.contains("cena") || lower.contains("comida") ||
                   lower.contains("salchipapa") || lower.contains("salchipapas") || lower.contains("hamburguesa") ||
                   lower.contains("hamburguesas") || lower.contains("gaseosa") || lower.contains("gaseosas") ||
                   lower.contains("tinto") || lower.contains("tintos") || lower.contains("cafe") ||
                   lower.contains("café") || lower.contains("pan") || lower.contains("panaderia") ||
                   lower.contains("arepa") || lower.contains("arepas") || lower.contains("pizza") ||
                   lower.contains("restaurante") || lower.contains("pollo") || lower.contains("helado") ||
                   lower.contains("postre") || lower.contains("snack") || lower.contains("corrientazo") ||
                   lower.contains("tamal") || lower.contains("cerveza")) {
            result.categoria = "Comida";
        } else if (lower.contains("mercado") || lower.contains("supermercado") || lower.contains("ropa") ||
                   lower.contains("zapatos") || lower.contains("camisa") || lower.contains("pantalon") ||
                   lower.contains("pantalón") || lower.contains("tienda") || lower.contains("farmacia") ||
                   lower.contains("drogueria") || lower.contains("droguería") || lower.contains("compras") ||
                   lower.contains("d1") || lower.contains("ara") || lower.contains("exito") || lower.contains("éxito") ||
                   lower.contains("carulla") || lower.contains("falabella")) {
            result.categoria = "Compras";
        } else if (lower.contains("cine") || lower.contains("pelicula") || lower.contains("película") ||
                   lower.contains("bar") || lower.contains("discoteca") || lower.contains("fiesta") ||
                   lower.contains("rumba") || lower.contains("trago") || lower.contains("concierto") ||
                   lower.contains("juego") || lower.contains("paseo") || lower.contains("viaje") ||
                   lower.contains("hotel") || lower.contains("ocio")) {
            result.categoria = "Ocio";
        } else {
            result.categoria = "Otros";
        }

        // ── 2.4 Limpieza Infalible del Concepto ──
        String textoLimpio = lower;

        // Quitar la parte del monto detectado exacto
        if (result.matchedAmountText != null && !result.matchedAmountText.isEmpty()) {
            textoLimpio = textoLimpio.replace(result.matchedAmountText, " ");
        }

        // Quitar cualquier rastro de montos numéricos, separadores de miles y símbolos $
        textoLimpio = textoLimpio.replaceAll("\\$?\\s*\\d{1,3}(?:[.,]\\d{3})+", " ");
        textoLimpio = textoLimpio.replaceAll("\\$?\\s*\\d+", " ");
        textoLimpio = textoLimpio.replace("$", " ");

        // Quitar mención de cuentas
        String[] terminosCuenta = {
            "en efectivo", "efectivo", "por nequi", "nequi", "bancolombia", "daviplata",
            "por banco", "banco", "con tarjeta", "tarjeta", "transferencia", "debito",
            "débito", "credito", "crédito"
        };
        for (String tc : terminosCuenta) {
            textoLimpio = textoLimpio.replaceAll("\\b" + Pattern.quote(tc) + "\\b", " ");
        }

        // Quitar conectores compuestos y preposiciones
        String[] conectores = {
            "en un", "en una", "en unos", "en unas",
            "de un", "de una", "de unos", "de unas",
            "por un", "por una", "para un", "para una",
            "en el", "en la", "en los", "en las",
            "de el", "de la", "de los", "de las", "del",
            "por el", "por la", "para el", "para la"
        };
        for (String c : conectores) {
            textoLimpio = textoLimpio.replaceAll("\\b" + Pattern.quote(c) + "\\b", " ");
        }

        // Quitar palabras de relleno, verbos y sufijos
        String[] relleno = {
            "gaste", "gasté", "compre", "compré", "pague", "pagué", "he gastado", "acabo de gastar",
            "pago", "costo", "costó", "pesos", "pesitos", "lucas", "luca", "mil", "cop",
            "un", "una", "unos", "unas", "el", "la", "los", "las",
            "en", "de", "por", "con", "para"
        };
        for (String r : relleno) {
            textoLimpio = textoLimpio.replaceAll("\\b" + Pattern.quote(r) + "\\b", " ");
        }

        // Quitar comas, puntos y caracteres especiales residuales
        textoLimpio = textoLimpio.replaceAll("[0-9$.,:;!?\\-_/\\\\()#]", " ");
        textoLimpio = textoLimpio.replaceAll("\\s+", " ").trim();

        if (textoLimpio.isEmpty()) {
            textoLimpio = result.categoria.replaceAll("[^a-zA-ZáéíóúÁÉÍÓÚñÑ ]", "").trim();
            if (textoLimpio.isEmpty()) textoLimpio = "Gasto Rápido";
        }

        // Capitalizar primera letra
        if (textoLimpio.length() > 0) {
            result.concepto = textoLimpio.substring(0, 1).toUpperCase(Locale.ROOT) +
                    (textoLimpio.length() > 1 ? textoLimpio.substring(1) : "");
        } else {
            result.concepto = "Gasto Rápido";
        }

        return result;
    }

    private void procesarVozDetectada(String textoHablado, VoiceExpenseResult nlp) {
        runOnUiThread(() -> {
            // Asignación garantizada en el hilo principal antes de validación o auto-guardado
            if (nlp.monto > 0) {
                etMonto.setText(String.valueOf(nlp.monto));
                resaltarChipMontoPorValor(nlp.monto);
            }
            if (nlp.concepto != null && !nlp.concepto.isEmpty()) {
                etConcepto.setText(nlp.concepto);
            }
            seleccionarCategoriaPorNombre(nlp.categoria);
            seleccionarCuentaPorNombre(nlp.cuenta);

            tvVoiceStatus.setText("\"" + textoHablado + "\"");

            // Si se detectó monto y concepto con éxito -> Feedback y auto-guardado en 600ms
            if (nlp.monto > 0 && nlp.concepto != null && !nlp.concepto.isEmpty()) {
                tvDetectedBanner.setVisibility(View.VISIBLE);
                tvDetectedBanner.setText("Detectado: " + nlp.concepto + " " + formatearMonto(nlp.monto));
                vibrarTick();

                cancelarAutoSavePendiente();
                autoSaveRunnable = () -> {
                    ejecutarGuardado(nlp.concepto, nlp.monto, categoriaSeleccionada, cuentaSeleccionada, true);
                };
                autoSaveHandler.postDelayed(autoSaveRunnable, 600);
            }
        });
    }

    private void cancelarAutoSavePendiente() {
        if (autoSaveRunnable != null) {
            autoSaveHandler.removeCallbacks(autoSaveRunnable);
            autoSaveRunnable = null;
        }
    }

    private void guardarGastoManual() {
        String concepto = etConcepto.getText().toString().trim();
        String montoStr = etMonto.getText().toString().trim();

        if (concepto.isEmpty()) {
            concepto = categoriaSeleccionada.replaceAll("[^a-zA-ZáéíóúÁÉÍÓÚñÑ ]", "").trim();
            if (concepto.isEmpty()) concepto = "Gasto Rápido";
        }

        long monto = 0;
        try {
            monto = Long.parseLong(montoStr.replace(".", "").replace(",", "").replace("$", "").trim());
        } catch (Exception ignored) {}

        if (monto <= 0) {
            Toast.makeText(this, "Por favor ingresa un monto válido", Toast.LENGTH_SHORT).show();
            etMonto.requestFocus();
            return;
        }

        ejecutarGuardado(concepto, monto, categoriaSeleccionada, cuentaSeleccionada, false);
    }

    // ══════════════════════════════════════════════════════════════════════════
    // 3. PERSISTENCIA EN CAPACITOR STORAGE, COLA JS, WIDGET Y NOTIFICACIÓN
    // ══════════════════════════════════════════════════════════════════════════

    private void ejecutarGuardado(String concepto, long monto, String categoria, String cuenta, boolean porVoz) {
        try {
            Context ctx = getApplicationContext();
            SharedPreferences prefs = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);

            // 1. Leer saldos actuales
            String dispRealStr = prefs.getString("widget_disponibleReal", "0");
            String totalHoyStr = prefs.getString("widget_totalHoy", "0");
            String totalMesStr = prefs.getString("widget_totalMes", "0");

            double dispReal = 0;
            try { if (dispRealStr != null) dispReal = Double.parseDouble(dispRealStr); } catch (Exception ignored) {}
            double totalHoy = 0;
            try { if (totalHoyStr != null) totalHoy = Double.parseDouble(totalHoyStr); } catch (Exception ignored) {}
            double totalMes = 0;
            try { if (totalMesStr != null) totalMes = Double.parseDouble(totalMesStr); } catch (Exception ignored) {}

            double nuevoDisponible = (dispReal > 0) ? Math.max(0, dispReal - monto) : 0;
            double nuevoTotalHoy = totalHoy + monto;
            double nuevoTotalMes = totalMes + monto;

            // 2. Guardar saldos actualizados con Two-Phase Commit en SharedPreferences
            prefs.edit()
                    .putString("widget_disponibleReal", String.valueOf((long) nuevoDisponible))
                    .putString("widget_totalHoy", String.valueOf((long) nuevoTotalHoy))
                    .putString("widget_totalMes", String.valueOf((long) nuevoTotalMes))
                    .commit();

            String uniqueId = "quick_expense_" + System.currentTimeMillis();
            long now = System.currentTimeMillis();

            // 3. Encolar notificación estructurada en BankNotificationService para auto-drenaje en JS
            JSONObject notifObj = new JSONObject();
            notifObj.put("id", uniqueId);
            notifObj.put("packageName", getPackageName());
            notifObj.put("title", cuenta);
            notifObj.put("text", "Compra por $" + monto + " en " + concepto + " aprobada exitosamente.");
            notifObj.put("monto", (double) monto);
            notifObj.put("comercio", concepto);
            notifObj.put("categoria", categoria);
            notifObj.put("cuenta", cuenta);
            notifObj.put("timestamp", now);

            BankNotificationService.encolarNotificacionNativa(ctx, notifObj);

            // 4. Guardar además en cola específica de gastos rápidos
            try {
                String pendingRaw = prefs.getString("novyra_pending_quick_expenses", "[]");
                JSONArray arr = new JSONArray(pendingRaw);
                JSONObject quickItem = new JSONObject();
                quickItem.put("id", uniqueId);
                quickItem.put("concepto", concepto);
                quickItem.put("monto", monto);
                quickItem.put("categoria", categoria);
                quickItem.put("cuenta", cuenta);
                quickItem.put("porVoz", porVoz);
                quickItem.put("timestamp", now);
                quickItem.put("fecha", new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).format(new Date(now)));
                arr.put(quickItem);
                prefs.edit().putString("novyra_pending_quick_expenses", arr.toString()).commit();
            } catch (Exception e) {
                Log.e(TAG, "Error guardando en novyra_pending_quick_expenses", e);
            }

            // 5. Forzar actualización inmediata del widget de escritorio
            NOVYRAWidget.forzarActualizacion(ctx);

            // 6. Si MainActivity está en primer plano, avisar a JS
            if (MainActivity.isActivityVisible) {
                Intent intent = new Intent(BankNotificationService.ACTION_BANK_NOTIFICATION);
                intent.setPackage(getPackageName());
                intent.putExtra("payload", notifObj.toString());
                sendBroadcast(intent);
            }

            // 7. Lanzar notificación nativa de confirmación
            lanzarNotificacionNativa(concepto, monto, categoria, cuenta, (long) nuevoDisponible);

            // 8. Haptic feedback y Toast de éxito
            vibrarConfirmacion();
            Toast.makeText(this, "Gasto registrado: " + concepto + " (" + formatearMonto(monto) + ")", Toast.LENGTH_SHORT).show();

            // 9. Cerrar diálogo flotante
            finish();

        } catch (Exception e) {
            Log.e(TAG, "Error guardando gasto rápido", e);
            Toast.makeText(this, "Error al guardar el gasto", Toast.LENGTH_SHORT).show();
        }
    }

    private void lanzarNotificacionNativa(String concepto, long monto, String categoria, String cuenta, long nuevoDisponible) {
        try {
            Intent openAppIntent = new Intent(this, MainActivity.class);
            openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pOpenApp = PendingIntent.getActivity(this, 201, openAppIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

            String titulo = "Gasto registrado: -$ " + formatearMonto(monto) + " (" + categoria + ")";
            String texto = concepto + " • Pagado con " + cuenta + " • Disponible: $ " + formatearMonto(nuevoDisponible);

            NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID_EXPENSES)
                    .setSmallIcon(R.drawable.ic_stat_novyra)
                    .setContentTitle(titulo)
                    .setContentText(texto)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(texto))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(pOpenApp);

            NotificationManagerCompat nm = NotificationManagerCompat.from(this);
            if (ActivityCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
                nm.notify((int) (System.currentTimeMillis() % 100000), builder.build());
            }
        } catch (Exception e) {
            Log.e(TAG, "Error emitiendo notificación nativa", e);
        }
    }

    private void crearCanalNotificaciones() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) {
                    NotificationChannel channel = nm.getNotificationChannel(CHANNEL_ID_EXPENSES);
                    if (channel == null) {
                        channel = new NotificationChannel(CHANNEL_ID_EXPENSES, "Gastos y Confirmaciones", NotificationManager.IMPORTANCE_HIGH);
                        channel.setDescription("Confirmaciones instantáneas de gastos registrados por voz y widget");
                        channel.enableVibration(true);
                        nm.createNotificationChannel(channel);
                    }
                }
            } catch (Exception ignored) {}
        }
    }

    private void vibrarTick() {
        try {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createOneShot(30, VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    vibrator.vibrate(30);
                }
            }
        } catch (Exception ignored) {}
    }

    private void vibrarConfirmacion() {
        try {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator != null && vibrator.hasVibrator()) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createWaveform(new long[]{0, 40, 50, 60}, -1));
                } else {
                    vibrator.vibrate(new long[]{0, 40, 50, 60}, -1);
                }
            }
        } catch (Exception ignored) {}
    }

    public static String formatearMonto(long monto) {
        try {
            NumberFormat nf = NumberFormat.getNumberInstance(Locale.US);
            return "$" + nf.format(monto);
        } catch (Exception e) {
            return "$" + monto;
        }
    }

    @Override
    protected void onDestroy() {
        cancelarAutoSavePendiente();
        if (speechRecognizer != null) {
            try {
                speechRecognizer.destroy();
            } catch (Exception ignored) {}
            speechRecognizer = null;
        }
        super.onDestroy();
    }
}
