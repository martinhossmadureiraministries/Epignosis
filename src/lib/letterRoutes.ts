/** Apenas destinos locais de trechos já disponíveis; nunca aceitar um URL arbitrário. */
export const LETTER_RETURN_PATHS = {
  '/academia/cartas/2joao': '2 João 1:1',
  '/academia/cartas/2joao/saudacao': '2 João 1:2–3',
  '/academia/cartas/2joao/verdade': '2 João 1:4–6',
  '/academia/cartas/2joao/advertencia': '2 João 1:7–9',
  '/academia/cartas/2joao/despedida': '2 João 1:10–13',
  '/academia/cartas/1joao/inicio': '1 João 1:1–4',
  '/academia/cartas/1joao/luz': '1 João 1:5–7',
  '/academia/cartas/1joao/confissao': '1 João 1:8–10',
  '/academia/cartas/1joao/revisao1': 'revisão de 1 João 1',
  '/academia/cartas/1joao/conhecer': '1 João 2:1–6',
  '/academia/cartas/1joao/mandamento': '1 João 2:7–11',
} as const;
export function resolveLetterReturn(value: string | null): { path: string; label: string } | null {
  if (!value || !Object.hasOwn(LETTER_RETURN_PATHS, value)) return null;
  return { path: value, label: LETTER_RETURN_PATHS[value as keyof typeof LETTER_RETURN_PATHS] };
}
