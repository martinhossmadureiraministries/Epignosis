#!/usr/bin/env node
/**
 * Gera (uma única vez) a chave de assinatura Android de Epignósis Koiné FORA do Git
 * e/ou publica os 4 GitHub Actions Secrets usando o `gh` autenticado do utilizador.
 *
 * Uso:
 *   npm run signing:setup     -> cria signing/epignosis-release.p12 + keystore.properties (gitignored)
 *   npm run signing:secrets   -> envia os 4 Secrets para o GitHub via `gh secret set`
 *
 * NUNCA imprime passwords no terminal.
 */
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const SIGN_DIR = path.resolve('signing');
const P12_PATH = path.join(SIGN_DIR, 'epignosis-release.p12');
const KEY_PATH = path.join(SIGN_DIR, 'epignosis-release.key');
const CRT_PATH = path.join(SIGN_DIR, 'epignosis-release.crt');
const PROPS_PATH = path.resolve('keystore.properties');
const ALIAS = 'epignosis-upload';

function randomPassword() {
  return execFileSync('openssl', ['rand', '-base64', '30'], { encoding: 'utf8' })
    .replace(/[/+=\n\r]/g, '')
    .slice(0, 30) + 'Ek9!';
}

function sh(cmd, args, options = {}) {
  return execFileSync(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], ...options });
}

function setup() {
  mkdirSync(SIGN_DIR, { recursive: true, mode: 0o700 });
  if (existsSync(P12_PATH) && existsSync(PROPS_PATH)) {
    console.log('✓ Chave já existe em signing/epignosis-release.p12 — não foi sobrescrita.');
    return;
  }
  if (existsSync(P12_PATH) && !existsSync(PROPS_PATH)) {
    console.error('✗ Existe signing/epignosis-release.p12 mas falta keystore.properties. Restaure a password do seu backup.');
    process.exit(1);
  }

  const storePassword = randomPassword();
  sh('openssl', [
    'req', '-x509', '-newkey', 'rsa:4096', '-sha256', '-days', '10000', '-nodes',
    '-keyout', KEY_PATH,
    '-out', CRT_PATH,
    '-subj', '/CN=Martinho Smael Madureira/OU=Epignosis Koine/O=Martinho Smael Madureira Ministries/L=Luanda/ST=Luanda/C=AO',
  ]);
  sh('openssl', [
    'pkcs12', '-export', '-name', ALIAS,
    '-inkey', KEY_PATH, '-in', CRT_PATH,
    '-out', P12_PATH,
    '-keypbe', 'AES-256-CBC', '-certpbe', 'AES-256-CBC', '-macalg', 'sha256',
    '-passout', `pass:${storePassword}`,
  ]);
  // Verificação imediata de integridade
  sh('openssl', ['pkcs12', '-in', P12_PATH, '-noout', '-passin', `pass:${storePassword}`]);

  const props = [
    `storeFile=${P12_PATH}`,
    `storePassword=${storePassword}`,
    `keyAlias=${ALIAS}`,
    `keyPassword=${storePassword}`,
    '',
  ].join('\n');
  writeFileSync(PROPS_PATH, props, { mode: 0o600 });
  for (const f of [P12_PATH, KEY_PATH, CRT_PATH]) chmodSync(f, 0o600);

  const fingerprint = sh('openssl', ['x509', '-in', CRT_PATH, '-noout', '-fingerprint', '-sha256'], {
    encoding: 'utf8',
  }).trim();

  console.log('✓ Keystore RSA 4096 / 10.000 dias gerado e validado (PKCS12 AES-256).');
  console.log(`  ${fingerprint}`);
  console.log(`  Pasta da chave (IGNORADA pelo Git): ${SIGN_DIR}`);
  console.log(`  Configuração local (IGNORADA):      ${PROPS_PATH}`);
  console.log('\n⚠ FAÇA JÁ UMA CÓPIA OFFLINE de `signing/epignosis-release.p12` e `keystore.properties`');
  console.log('  (pen USB cifrada / gestor de passwords). Sem eles não poderá atualizar a app instalada!');
  console.log('\nPróximo passo: `npm run signing:secrets` para gravar os 4 GitHub Secrets.');
}

function uploadSecrets() {
  if (!existsSync(P12_PATH) || !existsSync(PROPS_PATH)) {
    console.error('✗ Execute primeiro `npm run signing:setup`.');
    process.exit(1);
  }
  const props = Object.fromEntries(
    readFileSync(PROPS_PATH, 'utf8')
      .split('\n')
      .filter((l) => l.includes('='))
      .map((l) => {
        const idx = l.indexOf('=');
        return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
      }),
  );
  const base64 = readFileSync(P12_PATH).toString('base64');
  const secrets = {
    ANDROID_KEYSTORE_BASE64: base64,
    ANDROID_KEYSTORE_PASSWORD: props.storePassword,
    ANDROID_KEY_ALIAS: props.keyAlias,
    ANDROID_KEY_PASSWORD: props.keyPassword,
  };

  if (process.argv.includes('--single')) {
    const bundle = `${base64}\n${props.storePassword}\n${props.keyAlias}\n`;
    execFileSync('gh', ['secret', 'set', 'ANDROID_SIGNING'], {
      input: bundle,
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    console.log('✓ Secret único ANDROID_SIGNING atualizado no GitHub.');
  } else {
    for (const [name, value] of Object.entries(secrets)) {
      if (!value) {
        console.error(`✗ Valor vazio para ${name}.`);
        process.exit(1);
      }
      execFileSync('gh', ['secret', 'set', name], { input: value, stdio: ['pipe', 'inherit', 'inherit'] });
      console.log(`✓ Secret ${name} atualizado no GitHub.`);
    }
  }
  console.log('\nTudo pronto! Crie uma tag `git tag v1.0.0 && git push origin v1.0.0` para gerar APKs + AAB assinados.');
}

const mode = process.argv[2] ?? 'setup';
if (mode === 'secrets') uploadSecrets();
else setup();
