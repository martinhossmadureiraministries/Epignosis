import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { useActiveTime } from '../hooks/useActiveTime';

test('tempo ativo inclui frações e exclui pausa e segundo plano', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://localhost/', pretendToBeVisual: true });
  let clock = 0; let hidden = false;
  Object.defineProperty(dom.window.document, 'hidden', { configurable: true, get: () => hidden });
  const globals: Record<string, unknown> = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true };
  const previous = new Map<string, PropertyDescriptor | undefined>();
  for (const [name, value] of Object.entries(globals)) {
    previous.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  let model: ReturnType<typeof useActiveTime> | undefined;
  const now = () => clock;
  const Probe = () => { model = useActiveTime(true, now); return null; };
  const get = () => { assert.ok(model); return model; };
  const root = createRoot(dom.window.document.getElementById('root')!);
  try {
    await act(async () => { root.render(createElement(Probe)); });
    clock = 3750; assert.equal(get().getElapsedSeconds(), 3);
    await act(async () => { get().setManualPaused(true); });
    clock = 9000; assert.equal(get().getElapsedSeconds(), 3);
    await act(async () => { get().setManualPaused(false); });
    clock = 10250; assert.equal(get().getElapsedSeconds(), 5);
    await act(async () => { hidden = true; dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange')); });
    clock = 40000; assert.equal(get().getElapsedSeconds(), 5);
    await act(async () => { hidden = false; dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange')); });
    clock = 42000; assert.equal(get().getElapsedSeconds(), 7);
    await act(async () => { get().reset(); });
    assert.equal(get().getElapsedSeconds(), 0);
  } finally {
    await act(async () => root.unmount());
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete (globalThis as Record<string, unknown>)[name];
    }
    dom.window.close();
  }
});
