/**
 * Versão única da aplicação: injetada pelo Vite a partir de package.json no build;
 * em testes Node/tsx (sem Vite define), faz fallback para a versão corrente do pacote.
 */
export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '1.4.0';

export const APP_VERSION_LABEL = `v${APP_VERSION}`;

/** O que há de novo na fase atual (exibido no Dashboard / Perfil / Definições). */
export const CURRENT_PHASE = {
  version: '1.4',
  codename: 'Academia Koiné · GR101 U1 & GR102',
  highlights: [
    'v1.4.x (em validação unidade a unidade): GR101 Unidade 1 completa (1.1–1.3 com revisão espiral) + abertura de GR102 Unidade 1 (1.1), trilho por unidades, Bancada e Backup v2 compatível',
    'v1.4.0: Academia seminal offline em 5 áreas, lição-modelo GR101 · 1.1 aprovada em 8 blocos e Leitura Contínua com glossas PT',
    'v1.3.1: voz didática offline Erasmiana/Koiné audível + diagnóstico TTS Android e aviso/guias quando falta voz grega',
    '2 novos jogos semânticos: Campos Semânticos 4×4 (Synápsis) e Radar Semântico (19 jogáveis)',
    'Arena redesenhada: ecrã compacto, atalhos 1–4/Enter, áudio no feedback e rematch dos erros',
    '4 novas lições N2/N3 (41 no total) + retorno Lição → Jogo e remediação adaptativa',
  ],
} as const;
