#!/usr/bin/env bash
# Verifica o único certificado do APK (apksigner) ou AAB (keytool), recebendo a saída em stdin.
set -euo pipefail
if [ "$#" -ne 2 ] || { [ "$1" != apk ] && [ "$1" != aab ]; }; then
  echo 'Uso: verify-android-certificate.sh apk|aab SHA256_ESPERADO' >&2
  exit 2
fi
mode="$1"
expected="$(printf '%s' "$2" | tr -d ':[:space:]' | tr '[:lower:]' '[:upper:]')"
if [[ ! "$expected" =~ ^[0-9A-F]{64}$ ]]; then
  echo 'Impressão digital esperada inválida.' >&2
  exit 2
fi
if [ "$mode" = apk ]; then
  digests="$(sed -nE 's/^Signer #[0-9]+ certificate SHA-256 digest: *([0-9a-fA-F:]+) *$/\1/p')"
else
  digests="$(sed -nE 's/^[[:space:]]*SHA256: *([0-9a-fA-F:]+) *$/\1/p')"
fi
count="$(printf '%s\n' "$digests" | grep -c . || true)"
if [ "$count" != 1 ]; then
  echo "Esperava exatamente um certificado SHA-256; foram encontrados $count." >&2
  exit 1
fi
actual="$(printf '%s' "$digests" | tr -d ':[:space:]' | tr '[:lower:]' '[:upper:]')"
if [ "$actual" != "$expected" ]; then
  echo "O certificado de assinatura não corresponde ao certificado esperado." >&2
  exit 1
fi
echo 'Certificado SHA-256 corresponde ao certificado da versão anterior.'
