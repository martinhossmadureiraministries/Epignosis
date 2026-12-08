# Guia de Teste das Lições — Estão boas *realmente*?

Versão alvo: **`1.4.0`** · Trilho publicado: **15 lições** (`GR101 · 1.1–1.3` + `GR102 · 1.1–3.4`, **GR102 completo**).

Os testes automáticos (`npm run verify`, **111/111**) e o percurso E2E em Chromium mobile/desktop garantem que as 15 lições abrem, que o grego citado bate certo com o SBLGNT/MorphGNT, que não aparece inglês cru (`[Base EN]`) nos textos trabalhados e que o gate de **≥80% global + ≥80% por competência** funciona. **O que nenhum teste automático decide é se a explicação ensina bem, se o nível de dificuldade é justo e se a exegese convence.** É isso que este roteiro mede.

---

## 1. Circuito recomendado (cerca de 2 h, ou 4 sessões de 30 min)

Se não quiser refazer as 15 de seguida, teste estas **quatro lições por ordem** — cobrem a entrada em U3, duas lições médias e a prova de fecho:

| Ordem | Lição | Textos principais | O que esta amostra testa |
|---|---|---|---|
| 1 | **GR102 · 3.1** (`#/academia/gr102-u3-l1/objetivos`) | Mc 2:3–11 · 1 Jo 5:6–9 | Numerais `εἷς–τέσσαρες`, `οὐδείς/μηδείς`, reflexos `αὐτῷ/αὑτῷ`, recíproco `ἀλλήλων` |
| 2 | **GR102 · 3.2** (`#/academia/gr102-u3-l2/objetivos`) | Jo 14:15–21 · Mc 3:31–35 | `ἄλλος` vs. `ἕτερος` sem regra mecânica; possessivos, genitivo pronominal e homografias |
| 3 | **GR102 · 3.3** (`#/academia/gr102-u3-l3/objetivos`) | Mc 12:28–34 · Mt 16:13–17 | Correlativos (`ὅσος`, `τοιοῦτος`, `ποῖος`, `πόσος`) e usos especiais do artigo |
| 4 | **GR102 · 3.4** (`#/academia/gr102-u3-l4/objetivos`) | 1 Jo 3:1–10 · Mc 10:42–45 | Síntese cumulativa de GR102: grupos nominais, cópulas, aspeto em leitura e ponte para GR201 |

> **Antes de mexer no telemóvel principal:** em **Definições → Backup Local Versionado (v2)**, exporte um backup. Assim pode experimentar à vontade e repor o seu estado real no fim.

---

## 2. Protocolo pelos 8 blocos (25–35 min por lição)

Faça a lição **como estudante**, não como revisor de código: leia sem saltar parágrafos e tente responder **antes** de revelar correções.

1. **Objetivos (2 min)** — Leia os resultados esperados e a pergunta diagnóstica. No fim da lição, confirme se consegue mesmo fazer o que aqui foi prometido.
2. **Exposição guiada (6–8 min)** — Abra **«Conferir sílabas & IPA»** num exemplo grego e **«Ver correção»** em pelo menos uma armadilha. Pergunte: *a regra explica o texto ou o texto é torcido para caber na regra?*
3. **Leitura em voz alta (3 min)** — Leia em voz alta **primeiro** e só depois ouça a voz offline / marque **1 · Hesitante → 3 · Fluente**. A pausa sugerida (`|` / `||`) ajuda a respirar por grupos de sentido? Em Android, teste também sem rede: a voz didática offline deve soar sem falha silenciosa; qualquer queda para TTS nativo tem de mostrar aviso explícito.
4. **Léxico nuclear (2 min)** — Toque em **«Enviar todos para SM-2»** e depois em **«Reverificar no SM-2»**: a segunda ação deve dizer que todos os lemas já estão no SM-2 **sem reiniciar cartões**. As glosas PT são naturais e distinguem sentidos importantes?
5. **Análise decomposta (5 min)** — Erre **de propósito um item**: o feedback explica *porquê* o distrator falha, ou só diz que está errado? Nos segmentos (ex.: `ἐ` + `μοί`, `δευ` + `τέ` + `ρα`), a decomposição ajuda ou é artificial?
6. **Caderno de Exercícios (6–8 min)**
   - **GR→PT:** escreva uma tradução curta **sem copiar** e revele a rubrica + os 2 passos de pista. A rubrica discrimina compreensão real (casos, sujeito/objeto, conectores) ou aceita qualquer paráfrase vaga?
   - **PT→GR:** responda primeiro com politónica; num segundo item experimente **sem acentos/espíritos**. A app deve reconhecer as letras-base **e** pedir os diacríticos em falta, sem marcar como plenamente correto o que perdeu distinções politónicas.
   - Recarregue a página (`F5` no browser): o rascunho deve continuar lá (autosave).
   - **Explicar forma:** escreva 3–5 linhas com as suas palavras e só então compare com a resposta-modelo.
7. **Leitura Guiada do NT (4–5 min)** — Selecione as palavras pedidas nas observações. Depois toque no link **«Continuar … inteiro na área Leitura»**: o capítulo abre já nesse livro/capítulo, com callout **«Ligado à Academia»** para a lição certa (em **Mc 10** devem aparecer **duas**: `GR102 · 1.2` para Mc 10:18 e `GR102 · 3.4` para Mc 10:42–45).
8. **Avaliação Cumulativa + fecho (4 min)**
   - Faça uma ronda honesta. Para testar o **gate por competência**, acerte quase tudo mas erre os itens de **uma** competência com 2+ perguntas: mesmo com **global ≥80%**, a conclusão deve ficar bloqueada em **«Remediação dirigida necessária»** até passar o respetivo **check `rc-*`** (ou refazer a ronda a **100%**).
   - Guarde a **síntese no Caderno** e confirme-a em **Bancada → Caderno**.
   - Recorriga uma lição já concluída a 100%: **não deve somar XP outra vez** (+40 na 1.ª conclusão; +20 uma única vez quando uma lição concluída <100% chega pela primeira vez a 100%).

---

## 3. Seis critérios de «lição realmente boa»

Dê **0 / 1 / 2** a cada eixo (`0` = falha séria, `1` = utilizável mas a melhorar, `2` = sólido). Uma lição está pronta para manter como referência com **≥10/12 e nenhum 0 em fidelidade ao texto**.

1. **Fidelidade filológica** — o grego mostrado é o do SBLGNT (incluindo detalhes como `καθώς ἐστιν.` em 1 Jo 3:2 ou `ἐστὶν` com grave em 1 Jo 3:4), e a etiqueta MorphGNT citada não contradiz a concordância da frase.
2. **Verdade gramatical sem simplificações enganadoras** — tendências lexicais não são vendidas como leis absolutas; exceções e contexto são nomeados.
3. **Carga cognitiva justa** — um aluno que fez as lições anteriores consegue resolver sem adivinhar terminologia de GR201 (o sistema verbal sistemático fica mesmo para GR201).
4. **Feedback que ensina** — distratores plausíveis, explicação específica do erro, respostas-modelo que mostram o raciocínio e não apenas a conclusão.
5. **Transferência para leitura real** — ao passar à Leitura Contínua do capítulo, reconhece no texto corrido o que treinou no recorte.
6. **Clareza de PT-PT e conforto mobile** — português europeu natural, tabelas sem cortes em 360–390 px de largura, botões táteis utilizáveis com uma mão, funcionamento offline.

---

## 4. Pontos exegéticos concretos a escrutinar em 3.1–3.4

Se conhece gramáticas (Mounce, Merkle & Plummer, Kibuuka, Wallace, BDF), discuta especialmente estes pontos — foram escolhidos para evitar atalhos comuns:

- **3.1** — `ἑνί` em pausa vs. `ἑνὶ` contextual; `δύο` vs. dativo `δυσί(ν)`; negação `οὐδείς` vs. `μηδείς` e cumulação em `μηδενὶ μηδὲν εἴπῃς`; `ἐν αὐτῷ … ἐν αὑτῷ` (Jo 13:32) e `φυλάξατε ἑαυτά` (1 Jo 5:21); `ἐν ἑαυτοῖς` vs. `ἐν ἀλλήλοις` (Mc 9:50); **1 Jo 5:7–8 sem *Comma Johanneum*** no SBLGNT, com três neutros singulares retomados por `οἱ τρεῖς`.
- **3.2** — `ἄλλος` / `ἕτερος`: contraste real em **Gl 1:6–7**, ***variatio*** em **1 Co 12:8–10** e **Mt 16:14**, e **`ἄλλον παράκλητον` em Jo 14:16** lido pelo período (14:17, 14:18–19, 14:26) sem congelar etimologia; homografia **`ἐμοί` = `G1699 A-NPM`** em Jo 13:35 (concorda com `μαθηταί`) vs. dativo sg. de `ἐγώ`; `τὰ ἴδια` vs. `οἱ ἴδιοι` (Jo 1:11); série predicativa anártica `ἀδελφός … ἀδελφὴ καὶ μήτηρ` (Mc 3:35).
- **3.3** — **`G5101` é sempre `RI-*` no MorphGNT**, mesmo quando enclítico: é o **acento + a moldura** (`εἰ / ἐάν τις`, etc.) que distingue interrogativo de indefinido; `οἱ μὲν … δέ` distributivo vs. `οἱ δέ` de mudança/retoma de sujeito; `δευτέρα αὕτη` como apresentação tópica elíptica paralela a `Πρώτη ἐστίν` (Mc 12:29, 31); `μείζων τούτων` (género/termo de comparação), `[τὸ ἀγαπᾶν …]` substantivado com `περισσότερόν ἐστιν` (Mc 12:33) e `ἐξ ὅλης τῆς καρδίας σου` (posição de `ὅλης` e `σου`); artigo monádico/titular em `Σὺ εἶ ὁ Χριστὸς ὁ υἱὸς τοῦ θεοῦ τοῦ ζῶντος` / `τοῦ εὐλογητοῦ` (Mt 16:16 · Mc 14:61).
- **3.4**
  - **1 Jo 3:1–10 com 1:8–10 e 2:1–2:** sujeito genérico `[πᾶς ὁ (+ μή) + particípio]`, `μή` no particípio caracterizante vs. `οὐ / οὐχ / οὐδέ` no indicativo, presente de orientação/prática de vida e perfeito resultante (`γεγεννημένος`, `ἑώρακεν`, `ἔγνωκεν`, `οἴδαμεν`). A leitura proposta recusa **tanto** impecabilidade absoluta **como** indiferença ética — teste se a explicação sustenta este equilíbrio sem apagar nenhum dos dois polos da carta.
  - **Cópulas e concordância:** `3:4` `[ἡ ἁμαρτία] ἐστὶν [ἡ ἀνομία]` (dois artigos) vs. `3:7` `[δίκαιός] ἐστιν` (qualitativo anártico anteposto) vs. `3:8, 10` `[ἐκ τοῦ διαβόλου / θεοῦ] ἐστίν` (origem/filiação) vs. `3:10` neutro plural `φανερά` com cópula coletiva singular `ἐστιν`.
  - **3:2–3:** `ὅμοιοι + dativo αὐτῷ`, pergunta indireta `τί ἐσόμεθα`, e `[τὴν ἐλπίδα ταύτην]` (demonstrativo pós-positivo sem segundo artigo).
  - **Mc 10:42–45:** `[οἱ [δοκοῦντες [ἄρχειν [τῶν ἐθνῶν]]]]` + compostos `κατακυριεύουσιν / κατεξουσιάζουσιν` com genitivo `αὐτῶν`; `ὃς ἂν θέλῃ …` com predicativos anárticos `ὑμῶν διάκονος` / `πάντων δοῦλος` (`ἔσται` no SBLGNT, variante `ἔστω` assinalada); contraste **`διακονηθῆναι` (passivo) vs. `διακονῆσαι` (ativo)** e `[δοῦναι [τὴν ψυχὴν αὐτοῦ] [λύτρον] [ἀντὶ πολλῶν]]` lido na frase inteira (com `Mt 20:28` e `Fp 2:6–7`), não deduzido de `ἀντί` isolado.

---

## 5. Checklist Android / offline (quando testar no aparelho)

- Instala por cima de `v1.3.1` **sem pedir desinstalação** (mesmo `ao.martinhossmadureira.epignosiskoine` e mesmo certificado `76:07:4C:…:AB:3D`) e mantém XP, SM-2, Caderno e progresso da Academia.
- No rodapé/cabeçalho aparece **`v1.4.0`**; em **Academia** vê `GR101 U1 (3 lições) · GR102 U1 (4 lições) · GR102 U2 (4 lições) · GR102 U3 (4 lições)` e o callout **«GR102 concluído · ponte para GR201»**.
- Ative **Modo de avião** após o primeiro arranque: abrir `3.2–3.4`, consultar `Jo 14`, `Mc 12`, `1 Jo 3` e `Mc 10` na Leitura Contínua, ouvir a voz didática e gravar no Caderno funcionam sem internet.
- Exporte um **Backup v2** no fim da sessão de teste.

### Estado honesto do APK `1.4.0` e como desbloquear

- **Último APK público disponível:** `v1.3.1` (run Actions `48012410135`). **Nenhum APK `1.4.0` foi gerado nesta sessão.**
- **Porquê:** o workflow de release **`48065926866`** parou antes de iniciar os jobs por **faturação de GitHub Actions** na conta; e este sandbox não tem JDK/Android SDK/Gradle nem consegue alcançar `dl.google.com`, `services.gradle.org`, Maven Central/Google Maven ou os CDNs de assets de releases do GitHub. **Não foi publicada nenhuma tag `v1.4.0`** para não repetir runs falhados.
- **O que já está pronto:** `npm run verify` (111/111) e `npm run cap:sync` concluídos — o build web `1.4.0` @15 e o corpus SQLite v2 já estão sincronizados em `android/app/src/main/assets/public/` (ignorado pelo Git, como previsto).
- **Para testar já:** use o **Live Preview web** desta sessão (ou `npm run dev` local) com o roteiro acima — o motor da Academia, Leitura Contínua, voz G2P offline, SM-2 e Backup v2 são os mesmos que vão dentro da WebView Capacitor.
- **Para obter o APK assinado `1.4.0` (atualiza sobre `v1.3.1`):**
  1. **Via GitHub Actions:** regularize a faturação de Actions em *Settings → Billing and licensing* da conta e faça **Re-run failed jobs** no run `48065926866` (ou, depois de fundido em `main`, crie/empurre a tag `v1.4.0` apontando para `origin/main`). Os secrets `ANDROID_SIGNING` / `ANDROID_KEYSTORE_*` já existem; o workflow corre `verify`, compila `arm64-v8a` (+`1`), `armeabi-v7a` (+`0`), `universal` (+`2`) e `AAB`, assina com o mesmo certificado e publica o Release.
  2. **Localmente (PC/Mac com Java 21 + Android SDK):** com o keystore original configurado (`ANDROID_SIGNING` ou `keystore.properties`, ver [`ANDROID_RELEASE.md`](./ANDROID_RELEASE.md)), corra:
     ```bash
     npm ci
     npm run verify
     npm run cap:sync
     cd android && ./gradlew assembleRelease
     ```
     Antes de instalar no telemóvel principal, confirme no APK `app-arm64-v8a-release.apk` (ou `app-universal-release.apk`) a versão `1.4.0`, o `versionCode` — fórmula `(major*10000 + minor*100 + patch) * 10 + abiOffset`: **`104002` em `arm64-v8a`**, **`104001` em `armeabi-v7a`**, **`104000` em `universal`** — e o certificado `76:07:4C:FE:33:FA:50:83:3D:91:2B:C6:3F:09:20:9E:26:D5:0B:53:B2:47:24:91:D2:73:A7:BB:47:05:AB:3D` com `apksigner verify --print-certs`. No GitHub Release, os mesmos binários saem como `Epignosis-Koine-v1.4.0-arm64-v8a.apk`, `Epignosis-Koine-v1.4.0-armeabi-v7a.apk` e `Epignosis-Koine-v1.4.0-universal.apk` (acompanhados de `SHA256SUMS.txt`).

---

## 6. Ficha de feedback (copie e preencha por lição)

```text
Lição: GR102 · ___   Onde testei: [Web / APK ___ · modelo do telemóvel · Android ___]
Tempo real gasto: ___ min   Nota global (≥80%): ___%   Precisou de remediação? [sim/não — qual?]
Pontuação 0–2: Fidelidade _ · Verdade gramatical _ · Dificuldade justa _ · Feedback _ · Transferência _ · PT-PT/mobile _  (Total: __/12)

1) O que ficou REALMENTE claro e me ajudou a ler melhor o NT?
2) Onde senti salto de dificuldade, explicação longa demais ou regra demasiado rígida? (cite bloco/item, ex.: 3.3 · p6 · δευτέρα)
3) Alguma tradução/rubrica pareceu injusta (aceitou erro ou recusou tradução boa)? Qual a minha tradução?
4) Algum ponto exegético que deva ser revisto/nuançado (com referência gramatical ou paralelo do NT)?
5) Problema técnico ou de ecrã (texto cortado, voz, diacríticos, perda de rascunho, inglês cru)?
```

> Envie até mesmo notas curtas por item («`3.4 · w-gp2` rubrica demasiado estrita na ordem de `τὴν ψυχὴν αὐτοῦ`»). Esse nível de detalhe permite corrigir a lição exata sem adivinhar.
