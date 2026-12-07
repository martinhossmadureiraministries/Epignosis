import { copyFile, mkdir, stat } from 'node:fs/promises';

const SRC = 'dist-corpus/epignosis_corpus.db';
const DEST_DIR = 'dist/assets/databases';
const DEST = `${DEST_DIR}/epignosis_corpus.db`;

// Corre APÓS `npm run build` e ANTES de `cap sync android`: coloca o SQLite read-only completo
// do NT em dist/assets/databases para ser empacotado no APK e copiado pelo CapacitorSQLite.
await stat(SRC);
await stat('dist/index.html');
await mkdir(DEST_DIR, { recursive: true });
await copyFile(SRC, DEST);
const info = await stat(DEST);
console.log(
  `[native-corpus] ${DEST} pronto (${(info.size / 1024 / 1024).toFixed(2)} MiB) — será copiado para o APK por cap sync.`,
);
