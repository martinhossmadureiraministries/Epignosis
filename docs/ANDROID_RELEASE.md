# Guia de Build, Assinatura e Release Android — Epignósis Koiné

Application ID: **`ao.martinhossmadureira.epignosiskoine`**
Requisitos Android: **minSdk 24 (Android 7.0)** · **compile/targetSdk 36** · **Java 21** · **AGP 8.13.0** · **Gradle 8.14.3** · **Capacitor 8.6.3**.

---

## 1. Assinatura local (uma única vez, fora do Git)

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

> Nota sobre esta sessão Arena: foi gerado um keystore de referência em `/home/user/.epignosis-signing/` **fora** do workspace e dos snapshots. O token da integração Arena não tem permissão em `/actions/secrets` (HTTP 403). Para vincular a chave definitiva ao repositório, execute `npm run signing:setup && npm run signing:secrets` na sua máquina (gera uma chave nova caso ainda não exista `signing/`), ou copie o `.p12` + `keystore.properties` do backup que pretenda adotar antes de correr `signing:secrets`.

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

Se o workflow já tiver corrido e parado por falta de secrets, basta abrir o run em **Actions** e tocar em
**Re-run failed jobs** — os secrets são lidos novamente no re-run, sem precisar de nova tag.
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

Para v1.0.0: `100000` (universal), `100001` (v7a), `100002` (arm64).

---

## 4. Release automático via tag `v*`

O workflow **`.github/workflows/android-release.yml`** executa automaticamente ao publicar uma tag semântica:

```bash
# 1. Atualize "version" em package.json (ex.: 1.0.1) e faça merge na main
git tag v1.0.0
git push origin v1.0.0
```

Pipeline:
1. `npm ci` (lockfile reproduzível);
2. `npm run verify` (`tsc --noEmit` + `eslint` + 41 testes `node:test` + build PWA);
3. `brand:build` → `assets:generate` → `cap:sync` (inclui `corpus:build` + cópia do SQLite read-only para `assets/databases` + `native:icons`);
4. Validação da presença dos 4 Secrets;
5. `./gradlew :app:assembleRelease :app:bundleRelease` assinado com keystore em `$RUNNER_TEMP`;
6. **Verificação obrigatória de assinatura** (`apksigner verify --verbose --print-certs` em cada APK + `jarsigner -verify` no AAB — falha se algum estiver `unsigned`);
7. Geração de `SHA256SUMS.txt`;
8. Publicação direta no **GitHub Release** da tag com notas de instalação e os 5 ficheiros.

Também pode testar sem publicar release através de **Actions → Release Android → Run workflow** (`workflow_dispatch`), que apenas carrega os artefactos no workflow (retenção 30 dias).

---

## 5. Dados locais e atualizações

- **Corpus SQLite (`epignosis_corpus.db`)**: empacotado no APK e aberto **estritamente em `readonly: true`** (`src/db/nativeCorpusRepository.ts`). Nunca contém dados do utilizador. Se o esquema mudar numa futura versão, incremente `CORPUS_DB_VERSION` — a app recopia o asset imutável sem tocar no progresso.
- **Progresso mutável**: vive exclusivamente no **IndexedDB (Dexie v6)** — lições, cartões SM-2 por Strong, traduções às cegas, XP, recordes e Desafio Diário.
- **Backups**: o backup automático de cloud do Android está desativado (`allowBackup="false"` + `data_extraction_rules.xml`). A transferência entre dispositivos faz-se por **Perfil → Definições → Backup v1** (Merge ou Replace com snapshot de segurança), via Documentos/SAF.
- **Atualizações**: a verificação em Definições é manual (sem tracking em background) e consulta `releases/latest` do GitHub.
