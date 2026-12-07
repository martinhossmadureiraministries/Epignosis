import { register } from 'node:module';

// Em Node/jsdom (testes DOM sem Vite), assets estáticos exportam apenas o seu caminho URL.
// Usamos module.register (async, estável desde Node 20.6): o registerHooks síncrono teve um bug
// de encadeamento com o tsx em Node 22.22.0 (ERR_INVALID_RETURN_PROPERTY_VALUE com source null).
register(
  'data:text/javascript,' +
    encodeURIComponent(`
const ASSET_RE = /\\.(webp|png|jpe?g|svg|gif|ico|woff2?|ttf|otf|css)$/i;
export async function load(url, context, nextLoad) {
  if (ASSET_RE.test(url.split('?')[0])) {
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default ' + JSON.stringify(url) + ';',
    };
  }
  return nextLoad(url, context);
}
`),
);
