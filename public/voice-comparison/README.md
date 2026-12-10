# Ensaio de voz (experimental)

As amostras WAV foram geradas com eSpeak NG 1.52.0 através de `espeakng-loader` 0.2.4. Texto e processo reproduzíveis: `src/data/voiceComparisonRound2.json` e `scripts/generate-voice-comparison.py` (instalar `espeakng-loader==0.2.4` num ambiente Python separado e executar o script). A primeira ronda usa `grc` a 140 palavras/minuto; a segunda cruza cinco textos com:

- A: `grc`, 140 palavras/minuto;
- B: `grc`, 110 palavras/minuto;
- C: `grc`, 165 palavras/minuto;
- D: `grc+f3`, 140 palavras/minuto;
- E: `grc+m3`, 140 palavras/minuto.

A terceira ronda compara os ficheiros da opção B com duas cópias filtradas, geradas por `scripts/filter-voice-comparison.py` (numpy 2.2.6, scipy 1.15.3). Aplicam-se um passa-alto suave a 70 Hz e uma mistura, a 30% ou 55%, com sinal passa-baixo a 4500 Hz; o nível RMS é aproximado ao original sem clipping. Este tratamento pode reduzir aspereza, mas não separa ruído de fala, nem garante maior inteligibilidade. Os exemplos mantêm a duração e a pronúncia da opção B.

O motor e os dados de eSpeak NG não são distribuídos com estes ficheiros; as gravações são o resultado da sua síntese. Código do projeto: https://github.com/espeak-ng/espeak-ng (GPL-3.0-or-later); quaisquer planos de integrar o motor exigem revisão das respetivas licenças.

As amostras são uma **experiência auditiva**, não um certificado de fidelidade à pronúncia erasmiana. Falta revisão humana de vogais, ditongos, aspiração, acento e ritmo. Não substituem a voz das lições. As palavras escolhidas não constituem pares mínimos.

## Verificação fonética preliminar

Consulta local a `espeak_TextToPhonemes` (eSpeak NG 1.52.0, UTF-8, IPA) para `grc`, `grc+f3` e `grc+m3`: `ἕτερος` → `hˈeterˌos`; `ἡμέρα` → `hɛːmˈera`; `αἰών` → `aɪˈɔːn`; `οἶκος` → `ˈoɪkos`; `εὐαγγέλιον` → `ˌeʊaŋɡˈeliˌon`. Entre os pontos a rever, `θεός` → `θeˈos`, `φίλος` → `fˈilos` e `χάρις` → `xˈaris`: a convenção Erasmiana atual da app usa respetivamente /tʰ/, /pʰ/ e /kʰ/. As três variantes produziram a mesma transcrição IPA para estas palavras. É uma comparação do plano fonémico dos motores, não uma avaliação auditiva nem uma validação académica; existem outras convenções erasmianas.
