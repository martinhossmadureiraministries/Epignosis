import { copyFile, mkdir, stat } from 'node:fs/promises';

const SRC = 'dist-corpus/epignosis_corpus.db';
const DEST_DIR = 'dist/assets/databases';
const DEST = `${DEST_DIR}/epignosis_corpus.db`;

// Corre APÓS `build:native` e ANTES de `cap sync android`: injeta o SQLite apenas no pacote nativo,
// mantendo `public/` e o build Web/PWA livres de ficheiros .db.
await stat(SRC);
await stat('dist/index.html');
await mkdir(DEST_DIR, { recursive: true });
await copyFile(SRC, DEST);
const info = await stat(DEST);
console.log(`[native-corpus] ${DEST} pronto (${(info.size / 1024).toFixed(1)} KiB) — será copiado para o APK por cap sync.`);
