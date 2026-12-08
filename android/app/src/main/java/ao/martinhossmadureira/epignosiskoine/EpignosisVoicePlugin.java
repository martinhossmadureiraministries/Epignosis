package ao.martinhossmadureira.epignosiskoine;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.media.AudioAttributes;
import android.os.SystemClock;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Ponte nativa própria de voz (v1.3.1): elimina falhas silenciosas do caminho TTS Android.
 * - Aguarda onInit sem bloquear a main thread;
 * - Verifica o retorno real de setLanguage (LANG_MISSING_DATA / LANG_NOT_SUPPORTED);
 * - Distingue vozes gregas locais (offline) de vozes de rede / não instaladas;
 * - Verifica retorno síncrono de speak() e onError antes de onStart;
 * - Abre instalação/definições TTS em cadeia e só confirma quando startActivity tem sucesso.
 */
@CapacitorPlugin(name = "EpignosisVoice")
public class EpignosisVoicePlugin extends Plugin {
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private TextToSpeech tts;
    private boolean initDone = false;
    private boolean initOk = false;
    private String currentUtterance = null;

    private void ensureTts(Runnable onReady) {
        if (initDone) {
            mainHandler.post(onReady);
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            initDone = true;
            initOk = false;
            mainHandler.post(onReady);
            return;
        }
        final boolean[] created = {false};
        try {
            tts = new TextToSpeech(activity.getApplicationContext(), status -> {
                initDone = true;
                initOk = status == TextToSpeech.SUCCESS && tts != null;
                if (initOk) {
                    try {
                        tts.setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build());
                    } catch (Exception ignored) { }
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) {}
                        @Override public void onDone(String id) {
                            if (id != null && id.equals(currentUtterance)) currentUtterance = null;
                        }
                        @Override public void onError(String id) {
                            if (id != null && id.equals(currentUtterance)) currentUtterance = null;
                        }
                    });
                }
                mainHandler.post(onReady);
            });
            created[0] = true;
        } catch (Exception ex) {
            initDone = true;
            initOk = false;
        }
        if (created[0]) {
            mainHandler.postDelayed(() -> {
                if (!initDone) {
                    initDone = true;
                    initOk = false;
                    mainHandler.post(onReady);
                }
            }, 1800L);
        } else {
            mainHandler.post(onReady);
        }
    }

    private static boolean isGreekLocale(Locale locale) {
        if (locale == null) return false;
        String lang = locale.getLanguage();
        return "el".equalsIgnoreCase(lang) || "ell".equalsIgnoreCase(lang) || "gre".equalsIgnoreCase(lang);
    }

    private static boolean hasNotInstalledFeature(Voice voice) {
        try {
            Set<String> features = voice.getFeatures();
            if (features == null) return false;
            for (String f : features) {
                if (f != null && f.toLowerCase(Locale.US).contains("notinstalled")) return true;
            }
        } catch (Exception ignored) { }
        return false;
    }

    @PluginMethod
    public void diagnose(PluginCall call) {
        ensureTts(() -> {
            JSObject ret = new JSObject();
            ret.put("available", initOk);
            if (!initOk) {
                ret.put("greekSupported", false);
                ret.put("voices", new JSArray());
                ret.put("engines", listEngines());
                call.resolve(ret);
                return;
            }
            try {
                Locale el = Locale.forLanguageTag("el-GR");
                int langAvail = tts.isLanguageAvailable(el);
                boolean greekSupported = langAvail >= TextToSpeech.LANG_AVAILABLE;
                JSArray voices = new JSArray();
                int offlineCount = 0;
                int onlineCount = 0;
                Set<Voice> all = tts.getVoices();
                if (all != null) {
                    for (Voice v : all) {
                        if (!isGreekLocale(v.getLocale())) continue;
                        boolean network = v.isNetworkConnectionRequired();
                        boolean notInstalled = hasNotInstalledFeature(v);
                        boolean offline = !network && !notInstalled;
                        if (offline) offlineCount++; else onlineCount++;
                        JSObject o = new JSObject();
                        o.put("voiceURI", v.getName());
                        o.put("name", v.getLocale().getDisplayName(new Locale("pt", "PT")));
                        o.put("lang", v.getLocale().toLanguageTag());
                        o.put("localService", offline);
                        o.put("networkRequired", network);
                        o.put("notInstalled", notInstalled);
                        o.put("quality", v.getQuality());
                        voices.put(o);
                    }
                }
                String defaultEngine = null;
                try { defaultEngine = tts.getDefaultEngine(); } catch (Exception ignored) { }
                ret.put("defaultEngine", defaultEngine);
                ret.put("greekSupported", greekSupported);
                ret.put("langAvailableCode", langAvail);
                ret.put("offlineVoices", offlineCount);
                ret.put("onlineOrMissingVoices", onlineCount);
                ret.put("voices", voices);
                ret.put("engines", listEngines());
                call.resolve(ret);
            } catch (Exception ex) {
                call.reject("Falha ao diagnosticar TTS: " + ex.getMessage(), ex);
            }
        });
    }

    private JSArray listEngines() {
        JSArray arr = new JSArray();
        try {
            PackageManager pm = getContext().getPackageManager();
            Intent intent = new Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
            List<ResolveInfo> list = pm.queryIntentServices(intent, PackageManager.MATCH_ALL);
            if (list != null) {
                for (ResolveInfo ri : list) {
                    if (ri.serviceInfo == null) continue;
                    JSObject o = new JSObject();
                    o.put("packageName", ri.serviceInfo.packageName);
                    CharSequence label = ri.loadLabel(pm);
                    o.put("label", label != null ? label.toString() : ri.serviceInfo.packageName);
                    arr.put(o);
                }
            }
        } catch (Exception ignored) { }
        return arr;
    }

    @PluginMethod
    public void speak(PluginCall call) {
        final String rawText = call.getString("text", "");
        final String text = rawText == null ? "" : rawText.trim();
        final String lang = call.getString("lang", "el-GR");
        final float rate = call.getFloat("rate", 0.88f);
        final boolean preferOffline = call.getBoolean("preferOffline", true);
        if (text.isEmpty()) {
            call.reject("EMPTY_TEXT");
            return;
        }
        ensureTts(() -> {
            if (!initOk) {
                call.reject("NO_ENGINE", "NO_ENGINE");
                return;
            }
            try {
                stopInternal();
                Locale locale = Locale.forLanguageTag(lang);
                int available = tts.isLanguageAvailable(locale);
                if (available == TextToSpeech.LANG_NOT_SUPPORTED) {
                    call.reject("LANG_NOT_SUPPORTED", "LANG_NOT_SUPPORTED");
                    return;
                }
                int setRes = tts.setLanguage(locale);
                if (setRes == TextToSpeech.LANG_MISSING_DATA || setRes == TextToSpeech.LANG_NOT_SUPPORTED) {
                    call.reject(setRes == TextToSpeech.LANG_MISSING_DATA ? "MISSING_VOICE_DATA" : "LANG_NOT_SUPPORTED", "MISSING_VOICE");
                    return;
                }
                if (preferOffline) selectGreekVoice(true);
                tts.setSpeechRate(Math.max(0.5f, Math.min(1.5f, rate)));
                tts.setPitch(1.0f);

                final String id = "ek-" + System.currentTimeMillis();
                currentUtterance = id;
                final boolean[] settled = {false};
                final long enqueuedAt = SystemClock.elapsedRealtime();
                final boolean[] startedSeen = {false};
                final Runnable[] watchdogRef = {null};
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    private void resolveStarted() {
                        if (settled[0]) return;
                        settled[0] = true;
                        if (watchdogRef[0] != null) mainHandler.removeCallbacks(watchdogRef[0]);
                        JSObject r = new JSObject();
                        r.put("started", true);
                        r.put("utteranceId", id);
                        call.resolve(r);
                    }
                    @Override public void onStart(String uid) {
                        if (!id.equals(uid)) return;
                        startedSeen[0] = true;
                        mainHandler.post(this::resolveStarted);
                    }
                    @Override public void onDone(String uid) {
                        if (!id.equals(uid) || settled[0]) return;
                        long elapsed = SystemClock.elapsedRealtime() - enqueuedAt;
                        mainHandler.post(() -> {
                            if (settled[0]) return;
                            // Motores antigos podem só emitir onDone após fala real; conclusão instantânea
                            // sem onStart indica motor que descartou silenciosamente a utterance.
                            if (startedSeen[0] || elapsed >= 180L) resolveStarted();
                            else {
                                settled[0] = true;
                                if (watchdogRef[0] != null) mainHandler.removeCallbacks(watchdogRef[0]);
                                call.reject("SPEAK_SILENT_DONE", "SPEAK_SILENT_DONE");
                            }
                        });
                    }
                    @Override public void onError(String uid) {
                        if (!id.equals(uid) || settled[0]) return;
                        settled[0] = true;
                        if (watchdogRef[0] != null) mainHandler.removeCallbacks(watchdogRef[0]);
                        mainHandler.post(() -> call.reject("UTTERANCE_ERROR", "UTTERANCE_ERROR"));
                    }
                });

                Bundle params = new Bundle();
                params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, id);
                params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
                int rc = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, id);
                if (rc == TextToSpeech.ERROR) {
                    settled[0] = true;
                    call.reject("SPEAK_SYNC_ERROR", "SPEAK_SYNC_ERROR");
                    return;
                }
                // Watchdog: se o motor nem inicia nem conclui nem erra a tempo, não pendura a promessa
                Runnable wd = () -> {
                    if (!settled[0]) {
                        settled[0] = true;
                        try { tts.stop(); } catch (Exception ignored) { }
                        call.reject("SPEAK_TIMEOUT", "SPEAK_TIMEOUT");
                    }
                };
                watchdogRef[0] = wd;
                mainHandler.postDelayed(wd, 3200L);
            } catch (Exception ex) {
                call.reject("TTS_EXCEPTION: " + ex.getMessage(), ex);
            }
        });
    }

    private int selectGreekVoice(boolean offlineOnly) {
        try {
            Set<Voice> all = tts.getVoices();
            if (all == null) return 0;
            Voice best = null;
            for (Voice v : all) {
                if (!isGreekLocale(v.getLocale())) continue;
                boolean ok = !v.isNetworkConnectionRequired() && !hasNotInstalledFeature(v);
                if (!ok && offlineOnly) continue;
                if (best == null || v.getQuality() > best.getQuality()) best = v;
            }
            return best != null ? tts.setVoice(best) : -1;
        } catch (Exception ex) {
            return -1;
        }
    }

    private void stopInternal() {
        currentUtterance = null;
        if (tts != null && initOk) {
            try { tts.stop(); } catch (Exception ignored) { }
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopInternal();
        call.resolve();
    }

    private boolean tryStart(Intent intent) {
        Activity activity = getActivity();
        if (activity == null) return false;
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.startActivity(intent);
            return true;
        } catch (ActivityNotFoundException | SecurityException ex) {
            return false;
        } catch (Exception ex) {
            return false;
        }
    }

    @PluginMethod
    public void openInstaller(PluginCall call) {
        ensureTts(() -> {
            String engine = null;
            if (initOk) {
                try { engine = tts.getDefaultEngine(); } catch (Exception ignored) { }
            }
            String[][] candidates = {
                {TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA, "install_data"},
                {TextToSpeech.Engine.ACTION_CHECK_TTS_DATA, "check_data"},
                {"com.android.settings.TTS_SETTINGS", "tts_settings"},
            };
            for (String[] c : candidates) {
                if (engine != null) {
                    Intent scoped = new Intent(c[0]).setPackage(engine);
                    if (tryStart(scoped)) { resolveOpened(call, true, c[1] + "_engine"); return; }
                }
                if (tryStart(new Intent(c[0]))) { resolveOpened(call, true, c[1]); return; }
            }
            Intent market = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.tts"));
            if (tryStart(market)) { resolveOpened(call, true, "play_store"); return; }
            Intent web = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.tts"));
            if (tryStart(web)) { resolveOpened(call, true, "web_store"); return; }
            resolveOpened(call, false, "none");
        });
    }

    private void resolveOpened(PluginCall call, boolean opened, String target) {
        JSObject r = new JSObject();
        r.put("opened", opened);
        r.put("target", target);
        call.resolve(r);
    }

    @Override
    protected void handleOnDestroy() {
        mainHandler.removeCallbacksAndMessages(null);
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Exception ignored) { }
            tts = null;
        }
        initDone = false;
        initOk = false;
        super.handleOnDestroy();
    }
}
