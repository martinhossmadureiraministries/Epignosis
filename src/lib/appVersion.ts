/**
 * Versão única da aplicação: injetada pelo Vite a partir de package.json no build;
 * em testes Node/tsx (sem Vite define), faz fallback para a versão corrente do pacote.
 */
export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '1.2.0';

export const APP_VERSION_LABEL = `v${APP_VERSION}`;

/** O que há de novo na fase atual (exibido no Dashboard / Perfil). */
export const CURRENT_PHASE = {
  version: '1.2',
  codename: 'Bancada Exegética',
  highlights: [
    'Leitura contínua de capítulo + realce sintático (verbos, casos, particípios, discurso)',
    '3 novos jogos avançados: Cirurgia Verbal, Ouvido do Escriba e Arquiteto de Paradigmas',
    '2 novas lições avançadas (N4/N5) e área de estudo redesenhada',
  ],
} as const;
