# Guia de Build, Assinatura e Release Android — Epignósis Koiné

Application ID: **`ao.martinhossmadureira.epignosiskoine`**
Requisitos Android: **minSdk 24 (Android 7.0)** · **compile/targetSdk 36** · **Java 21** · **AGP 8.13.0** · **Gradle 8.14.3** · **Capacitor 8.6.3**.

> **Estado de preparação `1.4.0`:** GR102 está completo; o leitor humano online e a voz B1 experimental estão nas alterações locais em desenvolvimento. O último release público é `v1.3.1`. A verificação local e o sync Capacitor não equivalem a um APK compilado nem a testes em Android. Os versionCodes previstos são `104000` (universal), `104001` (armeabi-v7a) e `104002` (arm64-v8a); qualquer atualização tem de usar o certificado `76:07:4C:…:AB:3D`.
>
> **Bloqueios:** confirmar a fonte correspondente ao WASM GPL e as obrigações aplicáveis à voz B1 (`docs/VOICE_B1.md`); confirmar o âmbito da autorização e condições do áudio humano (`docs/AUDIO_HUMANO_PILOTO.md`); testar em dispositivos reais; desbloquear a faturação do GitHub Actions. O run `48065926866` é um **CI antigo**, não uma release do estado atual: voltar a executá-lo não compilaria as alterações locais. Não publicar tag nem release antes de concluir estas verificações e integrar o código aprovado. Ver também [`docs/GUIA_TESTE_LICOES.md`](./GUIA_TESTE_LICOES.md) e [`docs/TESTE_ANDROID_1_4.md`](./TESTE_ANDROID_1_4.md).

---

## 1. Assinatura local (uma única vez, fora do Git)

> **Atualizações da app existente:** não execute `signing:setup` para gerar uma chave nova. Use o keystore original, verifique o certificado e preserve cópias seguras; uma chave nova impede atualização por cima da 1.3.1.
>
> **Regra de ouro:** a chave de release **nunca** entra no Git, em PRs ou em artefactos públicos.
> Se perder a chave, os utilizadores que instalaram o APK não conseguirão atualizar por cima — teriam de desinstalar (perdendo dados locais sem backup).

Na sua máquina (com Node 22+, `openssl` e GitHub CLI `gh` autenticado com a sua conta):

```bash
npm ci
npm run signing:setup
```

Isto cria, **ignorados pelo `.gitignore`**:
- `signing/epignosis-release.p12` — keystore **RSA 4096 bits / SHA-256 / 10.000 dias** (PKCS12 AES-256, compatível com Java 21 / Gradle / `apksigner`);
- `signing/epignosis-release.key` e `.crt` — chave privada e certificado;
- `keystore.properties` — caminho + passwords lidas automaticamente por `android/app/build.gradle`.

### Cópia de segurança offline obrigatória
Copie **imediatamente** `signing/epignosis-release.p12` e `keystore.properties` para um gestor de passwords ou pen USB cifrada fora do computador.

> **Estado atual (desde v1.0.0):** o Secret de assinatura **`ANDROID_SIGNING`** (formato de 3 linhas descrito abaixo) já está ativo no repositório e assinou com sucesso os releases `v1.0.0` e `v1.0.1` (certificado SHA-256 `76:07:4C:FE:33:FA:50:83:3D:91:2B:C6:3F:09:20:9E:26:D5:0B:53:B2:47:24:91:D2:73:A7:BB:47:05:AB:3D`). O keystore original de referência reside em `/home/user/.epignosis-signing/` **fora** do workspace e dos snapshots — faça uma cópia de segurança offline imediata do `.p12` e das passwords; nunca troque esta chave em updates sobre instalações existentes.

---

## 2. Publicar os 4 GitHub Actions Secrets

Com `gh auth login` ativo na conta proprietária do repositório:

```bash
npm run signing:secrets
```

O script envia (sem imprimir valores no terminal):
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Pode confirmar a existência (sem ver os valores) com `gh secret list`.

### Alternativa sem computador (1 único Secret pelo navegador do telemóvel)
Se não tiver acesso a um terminal, pode adicionar **um único Secret** chamado **`ANDROID_SIGNING`** em
**GitHub → Settings → Secrets and variables → Actions → New repository secret**, com exatamente **3 linhas**:
1. `base64` do ficheiro `epignosis-release.p12` (numa só linha);
2. `storePassword` (= `keyPassword`);
3. `epignosis-upload` (o `keyAlias`).

Se um workflow de teste tiver corrido e parado por falta de secrets, o re-run usa novamente o **mesmo commit** desse run. Isso só serve para testar esse commit, nunca inclui alterações locais posteriores. Não disparar a publicação até os bloqueios descritos acima estarem resolvidos.
Para reconstituir os ficheiros locais a partir desse bloco de 3 linhas (num futuro PC):
```bash
mkdir -p signing && chmod 700 signing
sed -n '1p' ANDROID_SIGNING.txt | base64 -d > signing/epignosis-release.p12
PASS="$(sed -n '2p' ANDROID_SIGNING.txt)"
printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=epignosis-upload\nkeyPassword=%s\n' \
  "$PWD/signing/epignosis-release.p12" "$PASS" "$PASS" > keystore.properties
chmod 600 signing/epignosis-release.p12 keystore.properties
```

---

## 3. Compilar localmente

### Debug (testes rápidos; package `...epignosiskoine.debug`)
```bash
npm run cap:sync
npm run android:apk
# Saída: android/app/build/outputs/apk/debug/app-debug.apk
```

### Release assinado (usa `keystore.properties` ou variáveis de ambiente)
```bash
npm run cap:sync
cd android
./gradlew :app:assembleRelease
./gradlew -PdisableAbiSplits=true :app:bundleRelease
```

Saídas em `android/app/build/outputs/`:
- `apk/release/app-arm64-v8a-release.apk`
- `apk/release/app-armeabi-v7a-release.apk`
- `apk/release/app-universal-release.apk`
- `bundle/release/app-release.aab`

Se faltar `keystore.properties` e as variáveis `ANDROID_KEYSTORE_*`, o Gradle emite aviso e gera `*-release-unsigned.apk` — nunca publique esses ficheiros.

### VersionCode por ABI
`versionCode = (major*10000 + minor*100 + patch) * 10 + abiOffset`
- `universal`: `+0`
- `armeabi-v7a`: `+1`
- `arm64-v8a`: `+2`

Para **v1.1.0**: **`101000`** (universal), **`101001`** (v7a), **`101002`** (arm64).

---

## 4. Release automático via tag `v*`

O workflow **`.github/workflows/android-release.yml`** executa automaticamente ao publicar uma tag semântica:

```bash
# 1. Atualize "version" em package.json (ex.: 1.1.0) e faça merge do PR na main
git fetch origin main --quiet
git tag v1.1.0 origin/main
git push origin v1.1.0
```

Pipeline:
1. `npm ci` (lockfile reproduzível);
2. `npm run verify` (`tsc --noEmit` + `eslint` + **69 testes** `node:test`/DOM + build web);
3. `brand:build` → `assets:generate` → `cap:sync` (inclui `corpus:db` **schema v2** + cópia do SQLite read-only para `dist/assets/databases` + `native:icons`);
   *(Nota: `src/data/generated/*` é versionado no Git pelo `corpus:import`, pelo que o CI compila o SQLite v2 deterministicamente a partir deles sem precisar de rede externa.)*
4. Validação da presença dos 4 Secrets;
5. `./gradlew :app:assembleRelease :app:bundleRelease` assinado com keystore em `$RUNNER_TEMP`;
6. **Verificação obrigatória de assinatura** (`apksigner verify --verbose --print-certs` em cada APK, `jarsigner -verify` e `keytool -printcert` no AAB): falha se estiver por assinar ou se o certificado não corresponder ao SHA-256 da 1.3.1;
7. Geração de `SHA256SUMS.txt`;
8. Publicação direta no **GitHub Release** da tag com notas de instalação e os 5 ficheiros.

Também pode testar sem publicar release através de **Actions → Release Android → Run workflow** (`workflow_dispatch`), que apenas carrega os artefactos no workflow (retenção 30 dias).

---

## 5. Dados locais e atualizações

- **Corpus SQLite (`epignosis_corpus.db`)**: empacotado no APK e aberto **estritamente em `readonly: true`** (`src/db/nativeCorpusRepository.ts`). Nunca contém dados do utilizador. Na **v1.1.0**, `CORPUS_DB_VERSION` subiu de `1` para **`2`** (tabelas normalizadas `tokens` → FK `morph_codes`, `verses_fts` com `greek_unaccented`, `has_sigla`, `PRAGMA user_version = 2`, `manifest.json` com `bytes`/`sha256`): no primeiro arranque após atualizar de v1.0.x, a app substitui automaticamente a cópia local antiga pela v2 sem tocar no progresso do utilizador.
- **Progresso mutável**: vive exclusivamente no **IndexedDB (Dexie v7)** — lições, cartões SM-2 por Strong, traduções às cegas, XP, recordes e Desafio Diário. A migração **v6 → v7** é idempotente e transacional: atualiza as 91 entradas base com frequências reais, insere os 455 novos lemas curados (total **546**) e preserva todos os cartões SM-2, intervalos e XP existentes. O seed corre **antes** da subscrição `liveQuery` (leituras estritamente `'r'`).
- **Backups**: o backup automático de cloud do Android está desativado (`allowBackup="false"` + `data_extraction_rules.xml`). A transferência entre dispositivos faz-se por **Perfil → Definições → Backup v1** (Merge ou Replace com snapshot de segurança), via Documentos/SAF.
- **Atualizações**: a verificação em Definições é manual (sem tracking em background) e consulta `releases/latest` do GitHub.
