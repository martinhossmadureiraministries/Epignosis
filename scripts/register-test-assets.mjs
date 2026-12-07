import { register, registerHooks } from 'node:module';

// Em Node/jsdom (testes DOM sem Vite), assets estáticos exportam apenas o seu caminho URL.
// Preferimos registerHooks (Node >= 22.15, síncrono in-thread) para não criar um worker thread
// extra por processo de teste nem competir com o loader async do tsx em runners CI limitados.
const ASSET_RE = /\.(webp|png|jpe?g|svg|gif|ico|woff2?|ttf|otf|css)$/i;

function loadAsset(url, context, nextLoad) {
  if (ASSET_RE.test(url.split('?')[0])) {
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default ' + JSON.stringify(url) + ';',
    };
  }
  return nextLoad(url, context);
}

if (typeof registerHooks === 'function') {
  registerHooks({ load: loadAsset });
} else {
  register(
    'data:text/javascript,' +
      encodeURIComponent(`
const ASSET_RE = ${ASSET_RE.toString()};
export const load = ${loadAsset.toString()};
`),
  );
}
