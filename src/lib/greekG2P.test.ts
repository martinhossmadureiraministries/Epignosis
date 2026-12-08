import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyzeGreekWord, buildSpeechUnits, greekToIpa } from './greekG2P';
import { classifyGreekVoiceProbe, classifyNativeSpeakError, NATIVE_STATUS_LABELS, planGreekSpeech } from './voicePlan';
import { SEMANTIC_RADAR_ROUNDS } from '../data/phase13GamesData';

test('G2P Erasmiano: distingue η/ω longas, aspiradas, espírito áspero, gama nasal e acento', () => {
  const logos = analyzeGreekWord('λόγος', 'erasmian');
  assert.equal(logos.syllables.length, 2);
  assert.equal(logos.stressSyllable, 0);
  assert.equal(logos.ipa, 'ˈlo.ɡos');

  assert.equal(analyzeGreekWord('θεός', 'erasmian').ipa, 'tʰeˈos');
  assert.equal(analyzeGreekWord('θεός', 'erasmian').stressSyllable, 1);
  assert.equal(analyzeGreekWord('ἄγγελος', 'erasmian').ipa, 'ˈaŋ.ɡe.los');
  assert.equal(analyzeGreekWord('Ἐν', 'erasmian').ipa, 'ˈen');
  assert.equal(analyzeGreekWord('ἡ', 'erasmian').ipa, 'ˈhɛː');
  assert.equal(analyzeGreekWord('ὁ', 'erasmian').ipa, 'ˈho');
  assert.equal(analyzeGreekWord('ἦν', 'erasmian').ipa, 'ˈɛːn');
  assert.equal(analyzeGreekWord('ἦν', 'erasmian').units.some((u) => u.contour === 'fall'), true);
  assert.equal(analyzeGreekWord('πίστις', 'erasmian').ipa, 'ˈpis.tis');
  assert.equal(analyzeGreekWord('αὐτός', 'erasmian').ipa, 'au̯ˈtos');
  assert.equal(analyzeGreekWord('οὐ', 'erasmian').ipa, 'ˈuː');
  assert.equal(analyzeGreekWord('φῶς', 'erasmian').ipa, 'ˈpʰɔːs');
});

test('G2P: iota subscrito e diérese não são confundidos com ditongo comum', () => {
  const arche = analyzeGreekWord('ἀρχῇ', 'erasmian');
  assert.equal(arche.syllables.length, 2);
  assert.equal(arche.stressSyllable, 1);
  assert.ok(arche.ipa.includes('ɛːi̯'), arche.ipa);
  assert.equal(analyzeGreekWord('ἁμαρτίᾳ', 'erasmian').syllables.length, 4);

  // Diérese em υϊ/αϊ separa núcleos (ex.: Ἠσαΐας / Μαΐα) — duas vogais em hiato
  const hiatus = analyzeGreekWord('αϊ', 'erasmian');
  assert.equal(hiatus.syllables.length, 2);
});

test('G2P Koiné: iotacismo, fricativas e αυ/ευ surdas vs. sonoras', () => {
  assert.equal(analyzeGreekWord('λόγος', 'koine').ipa, 'ˈlo.ɣos');
  assert.equal(analyzeGreekWord('θεός', 'koine').ipa, 'θeˈos');
  assert.equal(analyzeGreekWord('πίστις', 'koine').ipa, 'ˈpis.tis');
  assert.equal(analyzeGreekWord('καιρός', 'koine').ipa, 'keˈros');
  assert.equal(analyzeGreekWord('αὐτός', 'koine').ipa, 'afˈtos');
  assert.equal(analyzeGreekWord('πνεῦμα', 'koine').ipa, 'ˈpnev.ma');
  assert.equal(analyzeGreekWord('εὐαγγέλιον', 'koine').units.some((u) => u.cons === 'v'), true);
  assert.equal(analyzeGreekWord('ὁ', 'koine').ipa, 'ˈo');
});

test('G2P: Jo 1:1a e todas as passagens do Radar geram unidades finitas com pausas e sem cortar em 6 palavras', () => {
  const jo1 = buildSpeechUnits('Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν.', 'erasmian');
  const words = jo1.filter((u) => u.wordStart).length;
  assert.equal(words, 12);
  assert.ok(jo1.some((u) => u.kind === 'pause' && u.durMs >= 120), 'pausa de vírgula/ponto');
  assert.ok(jo1.every((u) => Number.isFinite(u.durMs) && u.durMs > 0 && Number.isFinite(u.pitch)));
  assert.equal(greekToIpa('λόγος', 'erasmian'), 'ˈlo.ɡos');

  for (const r of SEMANTIC_RADAR_ROUNDS) {
    for (const sys of ['erasmian', 'koine'] as const) {
      const units = buildSpeechUnits(r.greekText, sys);
      assert.ok(units.length > 4, `${r.id} (${sys})`);
      assert.ok(units.every((u) => u.durMs > 0 && u.durMs < 500));
    }
  }
});

test('Plano de voz: Erasmiana usa offline sem alarme; Koiné/nativo avisa sempre que falta pacote ou falha', () => {
  assert.deepEqual(planGreekSpeech({ system: 'erasmian', nativeStatus: 'missing_voice' }).engine, 'offline');
  assert.equal(planGreekSpeech({ system: 'erasmian', nativeStatus: 'missing_voice' }).notice, null);

  const koineReady = planGreekSpeech({ system: 'koine', nativeStatus: 'ready_offline' });
  assert.equal(koineReady.engine, 'native');
  assert.equal(koineReady.notice, null);

  const koineMissing = planGreekSpeech({ system: 'koine', nativeStatus: 'missing_voice' });
  assert.equal(koineMissing.engine, 'offline');
  assert.equal(koineMissing.notice, 'missing_greek_voice');

  assert.equal(planGreekSpeech({ system: 'erasmian', preferNative: true, nativeStatus: 'missing_voice' }).notice, 'missing_greek_voice');
  assert.equal(planGreekSpeech({ system: 'koine', nativeStatus: 'no_engine' }).notice, 'no_tts_engine');
  assert.equal(planGreekSpeech({ system: 'koine', nativeStatus: 'ready_online' }).notice, 'network_voice_only');
  assert.equal(planGreekSpeech({ system: 'erasmian', preferNative: true, nativeStatus: 'error' }).notice, 'native_error');
});

test('Diagnóstico de voz: classifica offline, online, por instalar, sem motor e códigos exigidos', () => {
  assert.equal(classifyGreekVoiceProbe({ available: false, greekSupported: false, offlineVoices: 0, onlineVoices: 0, notInstalledVoices: 0 }), 'no_engine');
  assert.equal(classifyGreekVoiceProbe({ available: true, greekSupported: true, offlineVoices: 1, onlineVoices: 1, notInstalledVoices: 0 }), 'ready_offline');
  assert.equal(classifyGreekVoiceProbe({ available: true, greekSupported: true, offlineVoices: 0, onlineVoices: 1, notInstalledVoices: 0 }), 'ready_online');
  assert.equal(classifyGreekVoiceProbe({ available: true, greekSupported: true, offlineVoices: 0, onlineVoices: 1, notInstalledVoices: 1 }), 'missing_voice');
  assert.equal(classifyGreekVoiceProbe({ available: true, greekSupported: false, offlineVoices: 0, onlineVoices: 0, notInstalledVoices: 0 }), 'missing_voice');
  assert.equal(classifyNativeSpeakError('MISSING_VOICE_DATA'), 'missing_voice');
  assert.equal(classifyNativeSpeakError('LANG_NOT_SUPPORTED'), 'missing_voice');
  assert.equal(classifyNativeSpeakError('NO_ENGINE'), 'no_engine');
  assert.equal(classifyNativeSpeakError('SPEAK_SILENT_DONE'), 'error');

  const codes = Object.values(NATIVE_STATUS_LABELS).map((x) => x.code);
  for (const required of ['pronta_offline', 'pronta_online', 'faltam_dados_de_voz', 'motor_sem_grego', 'a_iniciar', 'erro']) {
    assert.ok(codes.includes(required as never), `falta código ${required}`);
  }

  // Erasmiana nunca escolhe el-GR moderno automaticamente, mesmo com voz offline pronta
  for (const status of ['ready_offline', 'ready_online', 'missing_voice', 'no_engine', 'error'] as const) {
    const p = planGreekSpeech({ system: 'erasmian', nativeStatus: status });
    assert.equal(p.engine, 'offline');
    assert.equal(p.notice, null);
  }
  // Voz apenas online nunca é tratada como sucesso offline: recai na app com aviso explícito
  const online = planGreekSpeech({ system: 'koine', nativeStatus: 'ready_online' });
  assert.equal(online.engine, 'offline');
  assert.equal(online.notice, 'network_voice_only');
});

test('G2P: θ distingue oclusiva aspirada Erasmiana de fricativa Koiné', () => {
  assert.equal(analyzeGreekWord('θεός', 'erasmian').ipa, 'tʰeˈos');
  assert.equal(analyzeGreekWord('θεός', 'koine').ipa, 'θeˈos');
});
