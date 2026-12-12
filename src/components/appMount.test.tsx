import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { indexedDB as fakeIndexedDB, IDBKeyRange as fakeIDBKeyRange } from 'fake-indexeddb';
import { act } from 'react';
import type { Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { GreekRichText } from './GreekRichText';
import gamePackJson from '../data/generated/ntGamePack.json';
import type { GameMistake } from '../games/types';

interface DomHarness {
  dom: JSDOM;
  cleanup: () => void;
}

function setupDom(hash = '#/'): DomHarness {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: `https://localhost/${hash}`,
    pretendToBeVisual: true,
  });
  const w = dom.window as unknown as Window &
    typeof globalThis & {
      matchMedia: (q: string) => MediaQueryList;
      scrollTo: () => void;
      indexedDB: IDBFactory;
      IDBKeyRange: typeof IDBKeyRange;
    };

  w.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
  w.scrollTo = () => {};
  w.indexedDB = fakeIndexedDB as unknown as IDBFactory;
  w.IDBKeyRange = fakeIDBKeyRange as unknown as typeof IDBKeyRange;
  if (!w.HTMLElement.prototype.scrollIntoView) {
    w.HTMLElement.prototype.scrollIntoView = () => {};
  }

  const replacements: Record<string, unknown> = {
    window: w,
    document: w.document,
    navigator: w.navigator,
    HTMLElement: w.HTMLElement,
    HTMLButtonElement: w.HTMLButtonElement,
    HTMLInputElement: w.HTMLInputElement,
    Node: w.Node,
    Element: w.Element,
    localStorage: w.localStorage,
    sessionStorage: w.sessionStorage,
    matchMedia: w.matchMedia,
    indexedDB: fakeIndexedDB,
    IDBKeyRange: fakeIDBKeyRange,
    requestAnimationFrame: (cb: FrameRequestCallback) => w.setTimeout(() => cb(Date.now()), 0),
    cancelAnimationFrame: (id: number) => w.clearTimeout(id),
    getComputedStyle: w.getComputedStyle.bind(w),
    CustomEvent: w.CustomEvent,
    KeyboardEvent: w.KeyboardEvent,
    MouseEvent: w.MouseEvent,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  const descriptors = new Map<string, PropertyDescriptor | undefined>();
  for (const [k, v] of Object.entries(replacements)) {
    descriptors.set(k, Object.getOwnPropertyDescriptor(globalThis, k));
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  }

  return {
    dom,
    cleanup: () => {
      for (const [k, desc] of descriptors) {
        if (!desc) delete (globalThis as Record<string, unknown>)[k];
        else Object.defineProperty(globalThis, k, desc);
      }
      dom.window.close();
    },
  };
}

const flush = (ms = 60): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function flushAct(ms = 60): Promise<void> {
  await act(async () => {
    await flush(ms);
  });
}

/** Espera por condição real de UI (sem sleeps fixos — robusto sob carga paralela no CI). */
async function waitForCondition(
  predicate: () => boolean,
  label: string,
  timeoutMs = 10_000,
): Promise<void> {
  const started = Date.now();
  while (!predicate()) {
    if (Date.now() - started > timeoutMs) {
      assert.fail(`Timeout (${timeoutMs} ms) à espera de: ${label}`);
    }
    await flushAct(40);
  }
}

async function waitForMatch(
  container: ParentNode,
  re: RegExp,
  label: string,
  timeoutMs = 10_000,
): Promise<void> {
  await waitForCondition(() => re.test(container.textContent ?? ''), label, timeoutMs);
}


function clickButton(el: Element | null | undefined, label: string): void {
  assert.ok(el instanceof globalThis.HTMLButtonElement, `Botão encontrado: ${label}`);
  assert.equal((el as HTMLButtonElement).disabled, false, `Botão ativo: ${label}`);
  act(() => {
    (el as HTMLButtonElement).dispatchEvent(
      new globalThis.MouseEvent('click', { bubbles: true, cancelable: true }),
    );
  });
}

function findButtonByText(container: ParentNode, text: string): HTMLButtonElement | undefined {
  return [...container.querySelectorAll('button')].find((b) => (b.textContent ?? '').includes(text));
}

test('React DOM smoke: <App /> monta 6 rotas reais com Dexie seed (546 lemas), router e SQLite fallback', async () => {
  const harness = setupDom('#/');
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { default: App } = await import('../App');
  const { Dexie } = await import('dexie');

  let root: Root | null = null;
  try {
    const container = harness.dom.window.document.getElementById('root')!;
    root = createRoot(container);

    // 1) Dashboard
    await act(async () => {
      root!.render(createElement(App));
    });
    await waitForCondition(
      () => (container.textContent?.length ?? 0) > 200,
      'Dashboard renderizou conteúdo real',
    );
    assert.ok(findButtonByText(container, 'Jogos') || container.querySelector('a[href="#/jogos"]'));

    // 2) Hub de Jogos (20 jogos jogáveis)
    act(() => {
      harness.dom.window.location.hash = '#/jogos';
    });
    await waitForMatch(container, /20 jogos jogáveis na v1\.\d+\.\d+/, 'Hub de Jogos com 20 jogos');
    for (const title of [
      'Unciais & Papiros',
      'Trilha dos Ditongos',
      'Falsos Amigos',
      'Léxis Grego',
      'Intruso Gramatical',
      'Restaurador',
      'Ouvido do Escriba',
      'Cirurgia Verbal',
      'Arquiteto de Paradigmas',
    ]) {
      assert.ok(
        (container.textContent ?? '').includes(title),
        `Hub mostra novo jogo: ${title}`,
      );
    }

    // 3) Dicionário Strong — por defeito mostra os 546 curados em PT
    act(() => {
      harness.dom.window.location.hash = '#/vocabulario/lexico';
    });
    await waitForMatch(container, /Curado PT \(546\)/, 'Dicionário Strong com 546 curados PT');
    assert.match(container.textContent ?? '', /NT completo \(5\.332\)/);
    assert.match(container.textContent ?? '', /λόγος/);

    // 4a) Tradução às Cegas — navegador dos 27 livros carrega João 1 inteiro (51 versículos) do corpus
    act(() => {
      harness.dom.window.location.hash = '#/traducao';
    });
    await waitForMatch(
      container,
      /vers\. com rascunho guardado/,
      'Laboratório de Tradução às Cegas',
    );
    await waitForMatch(
      container,
      /Ἀμὴν ἀμὴν λέγω/,
      `João 1:51 carregado do corpus NT completo (trecho atual: ${(container.textContent ?? '').match(/.{0,30}49.{0,160}/)?.[0] ?? 'sem 49'})`,
    );
    assert.match(container.textContent ?? '', /João 1:1/);
    assert.match(container.textContent ?? '', /NT · 27 livros/);

    // 4b) Leitor Interlinear — glossas Strong palavra a palavra do NT completo
    act(() => {
      harness.dom.window.location.hash = '#/vocabulario/interlinear';
    });
    await waitForMatch(
      container,
      /7\.927 versículos e 137\.554 palavras/,
      'Interlinear com 27 livros / 7.927 versículos / 137.554 palavras',
    );
    await waitForMatch(
      container,
      /51 versículos · SBLGNT/,
      'Capítulo contínuo de João 1 com 51 versículos',
    );
    assert.match(container.textContent ?? '', /Ἐν ἀρχῇ ἦν ὁ λόγος/);

    // 4c) Salto direto para fase avançada N4 (v1.2) — sem marcar lições nem farm de XP
    act(() => {
      harness.dom.window.location.hash = '#/licoes';
    });
    await waitForMatch(container, /Entrar diretamente numa fase/, 'Seletor de fase no Currículo');
    const n4Btn = findButtonByText(container, 'N4');
    assert.ok(n4Btn, 'Botão N4 do PhaseJumpCard presente');
    await act(async () => {
      n4Btn!.click();
    });
    const enterN4 = findButtonByText(container, 'Ver fase N4');
    assert.ok(enterN4, 'Botão Ver fase N4 presente');
    await act(async () => {
      enterN4!.click();
    });
    await waitForMatch(container, /Fase atual: N4/, 'Fase N4 gravada e refletida na UI');
    await waitForMatch(container, /Novo 1\.2/, 'Lições novas da v1.2 sinalizadas');

    act(() => {
      harness.dom.window.location.hash = '#/';
    });
    await waitForMatch(container, /Começar em N4/, 'Dashboard respeita a fase N4 escolhida');

    // 5) Perfil
    act(() => {
      harness.dom.window.location.hash = '#/perfil';
    });
    await waitForCondition(
      () => (container.textContent ?? '').includes('Strong revistos'),
      'Perfil com Strong revistos',
    );

    // 6) Jogo a1 via rota real /jogos/a1
    act(() => {
      harness.dom.window.location.hash = '#/jogos/a1';
    });
    await waitForMatch(container, /Etapa 1\/8/, 'Jogo a1 na Etapa 1/8 via rota real');
    assert.match(container.textContent ?? '', /Minúscula → Uncial/);

    // 7) Shell v1.4 em 5 áreas: Academia, Leitura Contínua (1 Jo 1 completo), Treino e Bancada
    for (const href of ['#/academia', '#/leitura', '#/treino', '#/bancada']) {
      assert.ok(container.querySelector(`nav[aria-label="Navegação principal"] a[href="${href}"]`), `Atalho principal ${href}`);
    }
    act(() => { harness.dom.window.location.hash = '#/academia'; });
    await waitForMatch(container, /Academia de Grego Koiné/, 'Hub da Academia');
    await waitForMatch(container, /Competências de GR101 · Unidade 1/, 'Painel de competências GR101');
    await waitForMatch(container, /Competências de GR102 · Unidades 1–3/, 'Painel de competências GR102 U1–U3');
    await waitForMatch(container, /GR101 U1 \(3 lições\) · GR102 U1 \(4 lições\) · GR102 U2 \(4 lições\) · GR102 U3 \(4 lições\)/, 'Subtítulo do trilho derivado das unidades publicadas');
    for (const id of ['gr101-u1-l1', 'gr101-u1-l2', 'gr101-u1-l3', 'gr102-u1-l1', 'gr102-u1-l2', 'gr102-u1-l3', 'gr102-u1-l4', 'gr102-u2-l1', 'gr102-u2-l2', 'gr102-u2-l3', 'gr102-u2-l4', 'gr102-u3-l1', 'gr102-u3-l2', 'gr102-u3-l3', 'gr102-u3-l4']) {
      assert.ok(container.querySelector(`[data-testid="academy-lesson-card-${id}"] a[href*="#/academia/${id}/"]`), `Cartão ativo ${id}`);
    }
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l1"] a[href*="#/academia/gr201-u1-l1/"]'), 'Cartão do modelo GR201 disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l1"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l2"] a[href*="#/academia/gr201-u1-l2/"]'), 'Cartão da lição do imperfeito disponível');
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l3"] a[href*="#/academia/gr201-u1-l3/"]'), 'Cartão da lição do futuro disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l3"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l4"] a[href*="#/academia/gr201-u1-l4/"]'), 'Cartão da lição do aoristo disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l4"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l5"] a[href*="#/academia/gr201-u1-l5/"]'), 'Cartão do segundo aoristo disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l5"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l6"] a[href*="#/academia/gr201-u1-l6/"]'), 'Cartão do presente médio-passivo disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l6"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l7"] a[href*="#/academia/gr201-u1-l7/"]'), 'Cartão do imperfeito médio-passivo disponível');
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l7"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l8"] a[href*="#/academia/gr201-u1-l8/"]'));
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l8"]')?.textContent ?? '', /modelo em validação/i);
    assert.ok(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l9"] a[href*="#/academia/gr201-u1-l9/"]'));
    assert.match(container.querySelector('[data-testid="academy-lesson-card-gr201-u1-l9"]')?.textContent ?? '', /modelo em validação/i);
    for (const code of [/GR102 · 2\.1/, /GR102 · 2\.2/, /GR102 · 2\.3/, /GR102 · 2\.4/]) {
      assert.match(container.querySelector('[data-testid="academy-unit-GR102-2"]')?.textContent ?? '', code, `Unidade 2 completa inclui ${code}`);
    }
    for (const code of [/GR102 · 3\.1/, /GR102 · 3\.2/, /GR102 · 3\.3/, /GR102 · 3\.4/]) {
      assert.match(container.querySelector('[data-testid="academy-unit-GR102-3"]')?.textContent ?? '', code, `Unidade 3 completa inclui ${code}`);
    }

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=62&cap=1'; });
    await waitForMatch(container, /Leitura Contínua/, 'Área Leitura Contínua');
    await waitForMatch(container, /1 João 1:10/, '1 João 1 completo (10 versículos) carregado lazy');
    assert.match(container.textContent ?? '', /mensagem, anúncio/, 'Glossa Reader PT de ἀγγελία sem inglês cru');
    assert.match(container.textContent ?? '', /Ligado à Academia · 5 lições \(GR101 · 1\.1 – GR201 · 1\.2\)/, 'Callout de 1 Jo 1 inclui as duas lições GR201');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l1"][href*="#/academia/gr201-u1-l1/leitura"]'), 'Link para GR201 · 1.1');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l2"][href*="#/academia/gr201-u1-l2/leitura"]'), 'Link para GR201 · 1.2');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr102-u2-l4"][href*="#/academia/gr102-u2-l4/leitura"]'), 'Link derivado de 1 Jo 1 para GR102 · 2.4');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=43&cap=1'; });
    await waitForMatch(container, /João 1:51/, 'João 1 inteiro carregado até 1:51');
    assert.match(container.textContent ?? '', /Ligado à Academia · 7 lições \(GR101 · 1\.1 – GR201 · 1\.5\)/, 'Callout de Jo 1 agrega sete lições até GR201 · 1.5');
    for (const id of ['gr101-u1-l1', 'gr101-u1-l2', 'gr102-u1-l1', 'gr102-u1-l2', 'gr102-u1-l3', 'gr102-u1-l4', 'gr201-u1-l5']) {
      assert.ok(container.querySelector(`[data-testid="reader-academy-link-${id}"][href*="#/academia/${id}/leitura"]`), `Link derivado de Jo 1 para ${id}`);
    }
    assert.match(container.textContent ?? '', /seio, regaço/, 'Glossa Reader PT de κόλπος sem inglês cru');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=62&cap=2'; });
    await waitForMatch(container, /1 João 2:17/, '1 João 2 carregado até 2:17');
    assert.match(container.textContent ?? '', /Ligado à Academia · 3 lições \(GR102 · 1\.4 – GR102 · 2\.2\)/, 'Callout de 1 Jo 2 liga GR102 · 1.4, 2.1 e 2.2');
    assert.ok(container.querySelector('a[href*="#/academia/gr102-u2-l1/leitura"]'), 'Link derivado para GR102 · 2.1');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr102-u2-l2"][href*="#/academia/gr102-u2-l2/leitura"]'), 'Link derivado de 1 Jo 2 para GR102 · 2.2');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=62&cap=4'; });
    await waitForMatch(container, /1 João 4:21/, '1 João 4 carregado até 4:21');
    assert.match(container.textContent ?? '', /Ligado à Academia · GR102 · 2\.3/, 'Callout de 1 Jo 4 liga GR102 · 2.3');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u2-l3"]')?.textContent ?? '', /GR102 · 2\.3 \(1Jo 4:1–6\)/, 'Link de 1 Jo 4 mostra intervalo 1Jo 4:1–6');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr102-u2-l3"][href*="#/academia/gr102-u2-l3/leitura"]'), 'Link derivado de 1 Jo 4 para GR102 · 2.3');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l4"]')?.textContent ?? '', /GR201 · 1\.4 \(1Jo 4:8–11\)/, 'Link de 1 Jo 4 para aoristo');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l4"][href*="#/academia/gr201-u1-l4/leitura"]'));


    act(() => { harness.dom.window.location.hash = '#/leitura?livro=41&cap=1'; });
    await waitForMatch(container, /Marcos 1:45/, 'Marcos 1 carregado até 1:45');
    assert.match(container.textContent ?? '', /Ligado à Academia · 3 lições \(GR102 · 2\.4 – GR201 · 1\.8\)/, 'Callout de Mc 1 inclui GR201 · 1.8');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u2-l4"]')?.textContent ?? '', /GR102 · 2\.4 \(Mc 1:1–8\)/, 'Link de Mc 1 mostra intervalo Mc 1:1–8');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l7"]')?.textContent ?? '', /GR201 · 1\.7 \(Mc 1:35–38\)/);
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l8"]')?.textContent ?? '', /GR201 · 1\.8 \(Mc 1:9–13\)/);
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l8"][href*="#/academia/gr201-u1-l8/leitura"]'));

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=43&cap=15'; });
    await waitForMatch(container, /João 15:27/, 'João 15 carregado até ao fim');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l9"]')?.textContent ?? '', /GR201 · 1\.9 \(Jo 15:14–17\)/);
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l9"][href*="#/academia/gr201-u1-l9/leitura"]'));

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=41&cap=2'; });
    await waitForMatch(container, /Marcos 2:28/, 'Marcos 2 carregado até 2:28');
    assert.match(container.textContent ?? '', /Ligado à Academia · GR102 · 3\.1/, 'Callout de Mc 2 liga GR102 · 3.1');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l1"]')?.textContent ?? '', /GR102 · 3\.1 \(Mc 2:3–11\)/, 'Link de Mc 2 mostra intervalo Mc 2:3–11');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l6"]')?.textContent ?? '', /GR201 · 1\.6 \(Mc 2:3–8\)/, 'Link de Mc 2 para presente médio-passivo');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l6"][href*="#/academia/gr201-u1-l6/leitura"]'));

    assert.match(container.textContent ?? '', /paralítico/, 'Glossa Reader PT de παραλυτικός em Mc 2');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=62&cap=5'; });
    await waitForMatch(container, /1 João 5:21/, '1 João 5 carregado até 5:21');
    assert.match(container.textContent ?? '', /Ligado à Academia · GR102 · 3\.1/, 'Callout de 1 Jo 5 liga GR102 · 3.1');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l1"]')?.textContent ?? '', /GR102 · 3\.1 \(1Jo 5:6–9\)/, 'Link de 1 Jo 5 mostra intervalo 1Jo 5:6–9');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=43&cap=14'; });
    await waitForMatch(container, /João 14:31/, 'João 14 carregado até 14:31');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l2"]')?.textContent ?? '', /GR102 · 3\.2 \(Jo 14:15–21\)/, 'Link de Jo 14 mostra intervalo Jo 14:15–21');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=41&cap=12'; });
    await waitForMatch(container, /Marcos 12:44/, 'Marcos 12 carregado até 12:44');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l3"]')?.textContent ?? '', /GR102 · 3\.3 \(Mc 12:28–34\)/, 'Link de Mc 12 mostra intervalo Mc 12:28–34');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=62&cap=3'; });
    await waitForMatch(container, /1 João 3:24/, '1 João 3 carregado até 3:24');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l4"]')?.textContent ?? '', /GR102 · 3\.4 \(1Jo 3:1–10\)/, 'Link de 1 Jo 3 mostra intervalo 1Jo 3:1–10');

    assert.match(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l3"]')?.textContent ?? '', /GR201 · 1\.3 \(1Jo 3:1–4\)/, 'Link de 1 Jo 3 para futuro');
    assert.ok(container.querySelector('[data-testid="reader-academy-link-gr201-u1-l3"][href*="#/academia/gr201-u1-l3/leitura"]'));

    const ptToggle = [...container.querySelectorAll('label')].find((label) => label.textContent?.includes('Mostrar Almeida'))?.querySelector('input');
    assert.ok(ptToggle);
    act(() => { ptToggle.click(); });
    assert.ok(container.querySelector('[data-testid="reader-translation"]'), 'Tradução pode estar visível antes da prática');
    clickButton(container.querySelector('[data-testid="reader-greek-token"]'), 'Inspecionar forma antes da prática');
    clickButton(findButtonByText(container, 'Começar leitura sem apoio'), 'Começar sem apoio');
    assert.equal(container.querySelectorAll('[data-testid="unassisted-greek"]').length, 24);
    assert.equal(container.querySelectorAll('[data-testid="reader-greek-token"]').length, 0, 'Sem acesso às análises ou etiquetas por toque');
    assert.equal(container.querySelectorAll('[data-testid="reader-translation"]').length, 0, 'Sem tradução mesmo se ligada antes');
    assert.equal(container.querySelector('input[type="checkbox"]'), null, 'Controlos de apoio ocultos');
    assert.equal(findButtonByText(container, 'Pré-estudo'), undefined, 'Pré-estudo oculto');
    assert.ok(container.querySelector('#unassisted-draft'), 'Rascunho disponível');
    clickButton(findButtonByText(container, 'Terminar leitura sem apoio'), 'Terminar sem apoio');
    assert.ok(container.querySelector('[data-testid="reader-greek-token"]'), 'Inspeção restaurada');
    assert.ok(container.querySelector('[data-testid="reader-translation"]'), 'Preferência anterior de tradução restaurada');
    assert.ok(findButtonByText(container, 'Pré-estudo'), 'Pré-estudo restaurado');

    act(() => { harness.dom.window.location.hash = '#/leitura?livro=41&cap=10'; });
    await waitForMatch(container, /Marcos 10:52/, 'Marcos 10 carregado até 10:52');
    assert.match(container.textContent ?? '', /Ligado à Academia · GR102 · 1\.2 · GR102 · 3\.4/, 'Callout de Mc 10 agrega GR102 · 1.2 (Mc 10:18) e GR102 · 3.4 (Mc 10:42–45)');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u1-l2"]')?.textContent ?? '', /GR102 · 1\.2 \(Mc 10:18\)/, 'Link de Mc 10 preserva intervalo Mc 10:18 em GR102 · 1.2');
    assert.match(container.querySelector('[data-testid="reader-academy-link-gr102-u3-l4"]')?.textContent ?? '', /GR102 · 3\.4 \(Mc 10:42–45\)/, 'Link de Mc 10 mostra intervalo Mc 10:42–45');

    act(() => { harness.dom.window.location.hash = '#/treino'; });
    await waitForMatch(container, /Prática transversal & referência rápida/, 'Hub Treino');

    act(() => { harness.dom.window.location.hash = '#/bancada/glossario'; });
    await waitForMatch(container, /espírito áspero/, 'Glossário EN→PT na Bancada');

    // Confirma diretamente no IndexedDB que o seed v7 gravou 546 lemas curados (e só 15 versículos no Dexie)
    const names = (await Dexie.getDatabaseNames()).filter((n) => !n.startsWith('__'));
    assert.ok(names.length >= 1, 'Base IndexedDB criada pelo boot real');
    const { EpignosisDB } = await import('../db/koineDb');
    const checkDb = new EpignosisDB(names[0]!);
    await checkDb.open();
    assert.equal(await checkDb.lexicon.count(), 546);
    assert.equal(await checkDb.verses.count(), 15);
    const stats = await checkDb.userStats.get('singleton');
    assert.equal(stats?.placementLevel, 4, 'Fase N4 persistida no userStats');
    assert.equal(stats?.xpTotal, 30, 'Apenas o XP único de diagnóstico foi concedido');
    assert.equal(await checkDb.lessonProgress.count(), 0, 'Salto de fase NÃO marca lições como concluídas');
    checkDb.close();
  } finally {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
    }
    harness.cleanup();
  }
});

test('React DOM interativo: Circuito das 24 Letras & Unciais (a1) joga as 8 etapas e chama onFinish com pontuação', async () => {
  const harness = setupDom();
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { default: UncialCircuitGame } = await import('../games/UncialCircuitGame');
  const { SettingsProvider } = await import('../contexts/SettingsContext');
  const { buildUncialOptions, toUncialScriptio, getTrueBreakIndices } = await import(
    '../lib/expandedGamesLogic'
  );
  const { GREEK_ALPHABET } = await import('../data/courseData');
  const { SCRIPTIO_CONTINUA_ROUNDS } = await import('../data/expandedGamesData');
  const { stripGreekDiacritics } = await import('../lib/greekPhonetics');

  const lowers = ['η', 'λ', 'ξ', 'ς'];
  const scIndices = [0, 1, 2, 3];
  let uncialStep = 0;
  let scStep = 0;
  let finishedScore = -1;
  let finishedMistakes: GameMistake[] | undefined;

  const container = harness.dom.window.document.getElementById('root')!;
  const root = createRoot(container);
  try {
    await act(async () => {
      root.render(
        createElement(
          SettingsProvider,
          null,
          createElement(UncialCircuitGame, {
            onFinish: (score: number, mistakes?: GameMistake[]) => {
              finishedScore = score;
              finishedMistakes = mistakes;
            },
          }),
        ),
      );
    });

    for (let roundIdx = 0; roundIdx < 8; roundIdx++) {
      if (roundIdx % 2 === 0) {
        const lower = lowers[uncialStep]!;
        const target = buildUncialOptions(lower, GREEK_ALPHABET, 101 + roundIdx * 37).find(
          (o) => o.isTarget,
        )!;
        const btn = [...container.querySelectorAll('button')].find(
          (b) => b.textContent?.trim() === target.upper,
        );
        clickButton(btn, `uncial ${target.upper}`);
        uncialStep++;
      } else {
        const seed = SCRIPTIO_CONTINUA_ROUNDS[scIndices[scStep]!]!;
        const uncial = toUncialScriptio(seed.words);
        const lens = seed.words.map((w) => stripGreekDiacritics(w).replace(/[^α-ωΑ-Ω]/g, '').length);
        for (const breakIdx of getTrueBreakIndices(lens)) {
          const label = `Separar após ${uncial[breakIdx]} (posição ${breakIdx + 1})`;
          clickButton(container.querySelector(`button[aria-label="${label}"]`), label);
        }
        scStep++;
        const readBtn = findButtonByText(container, 'Ler manuscrito');
        clickButton(readBtn, 'Ler manuscrito');
      }
      if (roundIdx % 2 === 0) {
        clickButton(findButtonByText(container, 'Confirmar'), 'Confirmar');
      }
      clickButton(findButtonByText(container, 'Continuar'), `Continuar etapa ${roundIdx + 1}`);
    }

    const expectedScriptio = scIndices.reduce((sum, idx) => {
      const breaks = SCRIPTIO_CONTINUA_ROUNDS[idx]!.words.length - 1;
      return sum + breaks * 15 + 25;
    }, 0);
    assert.equal(finishedScore, 4 * 25 + expectedScriptio, '4 unciais (25) + 4 scriptio perfeitos');
    assert.deepEqual(finishedMistakes, []);
  } finally {
    await act(async () => root.unmount());
    harness.cleanup();
  }
});

test('React DOM interativo: Restaurador de Manuscritos (d1) restaura 10 lacunas reais sem erros (350 pts)', async () => {
  const harness = setupDom();
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { SettingsProvider } = await import('../contexts/SettingsContext');
  const { ProgressProvider } = await import('../hooks/useProgress');
  const { default: ManuscriptRestorerGame } = await import('../games/ManuscriptRestorerGame');

  let finishedScore = -1;
  let finishedMistakes: GameMistake[] | undefined = [{ prompt: 'sentinel' }];
  const container = harness.dom.window.document.getElementById('root')!;
  const root = createRoot(container);

  try {
    await act(async () => {
      root.render(
        createElement(
          SettingsProvider,
          null,
          createElement(
            ProgressProvider,
            null,
            createElement(ManuscriptRestorerGame, {
              onFinish: (score: number, mistakes?: GameMistake[]) => {
                finishedScore = score;
                finishedMistakes = mistakes;
              },
            }),
          ),
        ),
      );
    });
    await waitForMatch(container, /Papiro 1\/10/, 'Primeiro papiro do Restaurador pronto');

    for (let step = 0; step < 10; step++) {
      const text = container.textContent ?? '';
      const refMatch = text.match(/Papiro \d+\/10 · (.+?)Pontos/);
      assert.ok(refMatch, `Referência visível no passo ${step + 1}`);
      const ref = refMatch[1]!.trim();
      const buttonTexts = new Set(
        [...container.querySelectorAll('button')].map((b) => b.textContent?.trim() ?? ''),
      );
      // Cl 1:15 tem 2 lacunas distintas: desambigua pelas 4 opções efetivamente visíveis na grelha
      const spec = gamePackJson.lacunae.find(
        (l) => l.ref === ref && [l.correct, ...l.distractors].every((o) => buttonTexts.has(o)),
      );
      assert.ok(spec, `Lacuna ${ref} identificada pelas 4 opções`);

      const candidates = [...container.querySelectorAll('button')].filter(
        (b) => b.textContent?.trim() === spec.correct,
      );
      assert.equal(candidates.length, 1, `Uma opção ${spec.correct}`);
      clickButton(candidates[0], `restaurar ${spec.correct}`);
      assert.match(container.textContent ?? '', /\+35 pts/);

      clickButton(
        findButtonByText(container, step === 9 ? 'Terminar restauro' : 'Próximo fragmento'),
        'avançar',
      );
    }

    await waitForCondition(() => finishedScore === 350, 'Restaurador terminou com 350 pts');
    assert.deepEqual(finishedMistakes, []);
  } finally {
    await act(async () => root.unmount());
    harness.cleanup();
  }
});


test('React DOM interativo: Cirurgia Verbal (b1) resolve as 8 operações e chama onFinish sem erros', async () => {
  const harness = setupDom();
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { SettingsProvider } = await import('../contexts/SettingsContext');
  const { default: CirurgiaVerbalGame } = await import('../games/CirurgiaVerbalGame');
  const { VERBAL_SURGERY_ROUNDS } = await import('../data/phase12GamesData');

  let finishedScore = -1;
  let finishedMistakes: GameMistake[] | undefined;
  const container = harness.dom.window.document.getElementById('root')!;
  const root = createRoot(container);
  try {
    await act(async () => {
      root.render(
        createElement(
          SettingsProvider,
          null,
          createElement(CirurgiaVerbalGame, {
            onFinish: (s, m) => {
              finishedScore = s;
              finishedMistakes = m;
            },
          }),
        ),
      );
    });
    for (let step = 0; step < 8; step++) {
      await waitForMatch(container, new RegExp(`Operação ${step + 1}/8`), `Operação ${step + 1}`);
      const correctButtons = VERBAL_SURGERY_ROUNDS.flatMap((r) =>
        Array.from(container.querySelectorAll('button')).filter((b) => b.textContent === r.correct && !b.disabled),
      );
      assert.ok(correctButtons.length >= 1, `Opção correta visível na operação ${step + 1}`);
      await act(async () => {
        correctButtons[0]!.click();
      });
      await waitForMatch(container, /Cirurgia precisa!/, `Feedback correto na operação ${step + 1}`);
      const nextBtn = findButtonByText(container, step < 7 ? 'Próxima operação' : 'Fechar mesa de cirurgia');
      assert.ok(nextBtn);
      await act(async () => {
        nextBtn!.click();
      });
    }
    await waitForCondition(() => finishedScore > 0, 'Cirurgia Verbal terminou com pontuação positiva');
    assert.deepEqual(finishedMistakes, []);
  } finally {
    await act(async () => root.unmount());
    harness.cleanup();
  }
});

test('React DOM integração: errar na Cirurgia Verbal sugere lições no pós-jogo, na Arena e no Curso', async () => {
  const harness = setupDom('#/jogos/b1');
  const { createRoot } = await import('react-dom/client');
  const { createElement } = await import('react');
  const { default: App } = await import('../App');
  const { VERBAL_SURGERY_ROUNDS } = await import('../data/phase12GamesData');
  const { db } = await import('../db/koineDb');

  let root: Root | null = null;
  try {
    const container = harness.dom.window.document.getElementById('root')!;
    root = createRoot(container);
    await act(async () => {
      root!.render(createElement(App));
    });

    // Ligação estática Jogo → Lições expansível sob o cabeçalho compacto
    await waitForMatch(container, /Operação 1\/8/, 'Cirurgia Verbal carregada via GameRunnerPage');
    const lessonsToggle = Array.from(container.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === 'Ver lições ligadas a este jogo',
    );
    assert.ok(lessonsToggle, 'Botão Lições no cabeçalho compacto do jogo');
    clickButton(lessonsToggle, 'Abrir lições ligadas');
    await waitForMatch(container, /Lições ligadas:/, 'Linha de lições ligadas no jogo');
    await waitForMatch(container, /Operação 1\/8/, 'Cirurgia Verbal carregada via GameRunnerPage');

    for (let step = 0; step < 8; step++) {
      await waitForMatch(container, new RegExp(`Operação ${step + 1}/8`), `Operação ${step + 1}`);
      const text = container.textContent ?? '';
      const strongs = text.match(/Mesa de cirurgia morfológica · (G\d+)/)?.[1];
      assert.ok(strongs, `Strong visível na operação ${step + 1}`);
      const round = VERBAL_SURGERY_ROUNDS.find((r) => r.strongs === strongs && text.includes(r.targetLabel));
      assert.ok(round, `Ronda identificada por ${strongs} + targetLabel`);

      const wrongBtn = Array.from(container.querySelectorAll('button')).find(
        (b) => !b.disabled && b.className.includes('font-greek') && (b.textContent ?? '').trim() !== round!.correct,
      );
      assert.ok(wrongBtn, `Opção errada disponível na operação ${step + 1}`);
      clickButton(wrongBtn, `Opção errada ${step + 1}`);
      await waitForMatch(container, /Forma correta:/, `Feedback de erro ${step + 1}`);
      const nextBtn = findButtonByText(container, step < 7 ? 'Próxima operação' : 'Fechar mesa de cirurgia');
      assert.ok(nextBtn, `Botão avançar ${step + 1}`);
      clickButton(nextBtn, `Avançar ${step + 1}`);
    }

    // 1) Ecrã pós-partida com recomendação baseada nos erros desta ronda
    await waitForMatch(container, /Partida registada!/, 'Resultado da partida');
    await waitForMatch(container, /Reforce o ponto onde errou/, 'Cartão de remediação pós-partida');
    await waitForMatch(container, /Lição 3\.[124]/, 'Lição verbal de N3 sugerida');
    const studyLinks = Array.from(container.querySelectorAll('a[href*="#/curso/n3/"]')).filter((a) =>
      /Estudar lição|Rever lição/.test(a.textContent ?? ''),
    );
    assert.ok(studyLinks.length >= 1, 'Pelo menos 1 CTA Estudar lição aponta para /curso/n3/...');
    const lessonHref = studyLinks[0]!.getAttribute('href') ?? '';
    assert.match(lessonHref, /\?fromGame=b1$/, 'CTA pós-jogo transporta ?fromGame=b1 para retorno Lição → Jogo');

    // 1b) Fluxo de retorno Lição → Jogo: abre a lição sugerida, preserva fromGame até ao quiz e aprova
    act(() => {
      studyLinks[0]!.dispatchEvent(
        new harness.dom.window.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }),
      );
    });
    await waitForMatch(container, /Veio de Cirurgia Verbal/, 'Banner de origem Arena → Lição');
    assert.match(harness.dom.window.location.hash, /fromGame=b1/, 'Hash da lição mantém fromGame=b1');
    const quizStepBtn = Array.from(container.querySelectorAll('nav[aria-label="Passos da lição"] button')).find(
      (b) => /Quiz/.test(b.textContent ?? ''),
    );
    assert.ok(quizStepBtn, 'Passo Quiz no stepper da lição');
    clickButton(quizStepBtn, 'Ir ao Quiz da lição sugerida');
    await waitForMatch(container, /Pergunta 1\//, 'Quiz da lição aberto com fromGame preservado');
    assert.match(harness.dom.window.location.hash, /\/quiz\?fromGame=b1$/, 'Stepper preserva ?fromGame=b1 no quiz');

    const { findLessonLocation } = await import('../data/curriculum');
    const seg = harness.dom.window.location.hash.replace(/^#\//, '').split('?')[0]!.split('/');
    const lessonLoc = findLessonLocation(seg[1], seg[2], seg[3])!;
    for (let qi = 0; qi < lessonLoc.lesson.quiz.length; qi++) {
      await waitForMatch(container, new RegExp(`Pergunta ${qi + 1}/${lessonLoc.lesson.quiz.length}`), `Pergunta ${qi + 1}`);
      const correctText = lessonLoc.lesson.quiz[qi]!.options[lessonLoc.lesson.quiz[qi]!.correctIndex]!;
      const optBtn = Array.from(container.querySelectorAll('button')).find(
        (b) => !b.disabled && (b.textContent ?? '').trim() === correctText,
      );
      assert.ok(optBtn, `Opção correta da pergunta ${qi + 1}`);
      clickButton(optBtn, `Responder certo ${qi + 1}`);
      const advLabel = qi + 1 < lessonLoc.lesson.quiz.length ? 'Próxima pergunta' : 'Concluir quiz';
      await waitForMatch(container, new RegExp(advLabel), `Botão ${advLabel}`);
      clickButton(findButtonByText(container, advLabel)!, advLabel);
    }
    await waitForMatch(container, /Lição concluída!/, 'Lição aprovada ≥70%');
    await waitForMatch(container, /Voltar a Cirurgia Verbal/, 'CTA primário de retorno ao jogo pós-quiz');
    const backToGame = Array.from(container.querySelectorAll('button')).find((b) =>
      /Voltar a Cirurgia Verbal/.test(b.textContent ?? ''),
    );
    assert.ok(backToGame, 'Botão Voltar a Cirurgia Verbal presente');
    clickButton(backToGame, 'Voltar a Cirurgia Verbal');
    await waitForMatch(container, /Operação 1\/8/, 'Regressou ao jogo Cirurgia Verbal para aplicar a lição');

    // Volta ao histórico pós-partida para continuar a verificação transversal
    act(() => {
      harness.dom.window.history.back();
    });
    await new Promise((r) => setTimeout(r, 50));

    // O registo ficou persistido com tópicos/erros
    const runs = await db.gameRuns.where('gameId').equals('b1').toArray();
    assert.ok(runs.length >= 1, 'GameRun de b1 persistido');
    assert.equal(runs[runs.length - 1]!.mistakes!.length, 8, '8 erros gravados na partida');

    // 2) Arena de Jogos reflete o plano de revisão transversal
    act(() => {
      harness.dom.window.location.hash = '#/jogos';
    });
    await waitForMatch(container, /Plano de revisão · Da Arena para as Lições/, 'Plano de revisão na Arena');
    await waitForMatch(container, /Cirurgia Verbal/, 'Origem Cirurgia Verbal citada na Arena');

    // 3) Curso/Lições mostra as recomendações vindas da Arena
    act(() => {
      harness.dom.window.location.hash = '#/licoes';
    });
    await waitForMatch(container, /Recomendado pelos seus erros na Arena/, 'Recomendações no Curso');
    assert.ok(
      Array.from(container.querySelectorAll('a[href*="#/curso/n3/"]')).some((a) =>
        /Estudar lição/.test(a.textContent ?? ''),
      ),
      'Curso tem link direto para estudar a lição verbal recomendada',
    );
  } finally {
    if (root) {
      await act(async () => root!.unmount());
    }
    harness.cleanup();
  }
});

test('GreekRichText interpreta **negrito** com grego inline sem deixar asteriscos literais', () => {
  const html = renderToStaticMarkup(
    <GreekRichText text="Uso cristológico: **ὁ λόγος** distinto de «ἐν ἀρχῇ» (Jo 1:1)." />,
  );
  assert.ok(!html.includes('**'), `sem ** literal em ${html}`);
  const dom = new JSDOM(`<div id="x">${html}</div>`);
  const strong = dom.window.document.querySelector('strong');
  assert.equal(strong?.textContent, 'ὁ λόγος');
  assert.equal(strong?.querySelectorAll('span[lang="grc"].font-greek').length, 2);
  const allGreek = Array.from(dom.window.document.querySelectorAll('span[lang="grc"]')).map((el) => el.textContent);
  assert.deepEqual(allGreek, ['ὁ', 'λόγος', 'ἐν', 'ἀρχῇ']);
});
