import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const expected = '76:07:4C:FE:33:FA:50:83:3D:91:2B:C6:3F:09:20:9E:26:D5:0B:53:B2:47:24:91:D2:73:A7:BB:47:05:AB:3D';
const bare = expected.replaceAll(':', '').toLowerCase();
function verify(mode: string, text: string, fingerprint = expected) {
  return spawnSync('bash', ['scripts/verify-android-certificate.sh', mode, fingerprint], { input: text, encoding: 'utf8' });
}

test('verifica o certificado exato e único do APK e do AAB', () => {
  assert.equal(verify('apk', `Verified\nSigner #1 certificate SHA-256 digest: ${bare}\n`).status, 0);
  assert.equal(verify('aab', `Certificate fingerprints:\n\t SHA256: ${expected}\n`).status, 0);
  assert.notEqual(verify('apk', `Signer #1 certificate SHA-256 digest: ${'0'.repeat(64)}\n`).status, 0);
  assert.notEqual(verify('apk', 'Verified, no certificate\n').status, 0);
  assert.notEqual(verify('apk', `Signer #1 certificate SHA-256 digest: ${bare}\nSigner #2 certificate SHA-256 digest: ${bare}\n`).status, 0);
  assert.notEqual(verify('aab', `SHA256: ${expected}\nSHA256: ${expected}\n`).status, 0);
  assert.notEqual(verify('aab', `SHA256: ${expected}\n`, 'bad').status, 0);
});
