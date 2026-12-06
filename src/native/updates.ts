import { Browser } from '@capacitor/browser';
import { isNativeApp } from './platform';

const RELEASES_API =
  'https://api.github.com/repos/martinhossmadureiraministries/Epign-sis-Koin-/releases/latest';
const RELEASES_PAGE =
  'https://github.com/martinhossmadureiraministries/Epign-sis-Koin-/releases';

export interface UpdateCheckResult {
  currentVersion: string;
  latestVersion?: string;
  updateAvailable: boolean;
  releaseUrl: string;
  message: string;
}

function parseSemver(v: string): [number, number, number] {
  const clean = v.replace(/^v/i, '').split('-')[0] ?? '0.0.0';
  const [a = 0, b = 0, c = 0] = clean.split('.').map((n) => Number.parseInt(n, 10) || 0);
  return [a, b, c];
}

export function isNewerVersion(candidate: string, current: string): boolean {
  const [a1, b1, c1] = parseSemver(candidate);
  const [a2, b2, c2] = parseSemver(current);
  if (a1 !== a2) return a1 > a2;
  if (b1 !== b2) return b1 > b2;
  return c1 > c2;
}

/**
 * Verificação manual de atualizações (apenas quando o utilizador pede — zero tracking em background).
 * Na app Android consulta a API pública de Releases do GitHub; na PWA indica recarregar para buscar o novo SW.
 */
export async function checkForAppUpdates(): Promise<UpdateCheckResult> {
  const currentVersion = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '1.0.0';
  if (!isNativeApp()) {
    return {
      currentVersion,
      updateAvailable: false,
      releaseUrl: RELEASES_PAGE,
      message: `Versão Web/PWA ${currentVersion}. O Service Worker atualiza automaticamente; recarregue a página se acabou de instalar.`,
    };
  }

  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (res.status === 404) {
      return {
        currentVersion,
        updateAvailable: false,
        releaseUrl: RELEASES_PAGE,
        message: `Está na versão ${currentVersion}. Ainda não há releases públicas mais recentes.`,
      };
    }
    if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
    const data = (await res.json()) as { tag_name?: string; html_url?: string };
    const latest = (data.tag_name ?? '').replace(/^v/i, '');
    const available = Boolean(latest) && isNewerVersion(latest, currentVersion);
    return {
      currentVersion,
      ...(latest ? { latestVersion: latest } : {}),
      updateAvailable: available,
      releaseUrl: data.html_url ?? RELEASES_PAGE,
      message: available
        ? `Nova versão v${latest} disponível! Toque em "Abrir release" para descarregar o APK.`
        : `Está a usar a versão mais recente (v${currentVersion}).`,
    };
  } catch {
    return {
      currentVersion,
      updateAvailable: false,
      releaseUrl: RELEASES_PAGE,
      message: 'Sem ligação ao GitHub agora. Verifique a sua internet e tente novamente.',
    };
  }
}

export async function openReleasePage(url = RELEASES_PAGE): Promise<void> {
  if (isNativeApp()) {
    await Browser.open({ url });
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
