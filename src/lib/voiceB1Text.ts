/** Divide sem truncar: limita o trabalho do sintetizador e mantém palavras e marcas gregas. */
export function splitVoiceText(text: string, max = 240): string[] {
  if (max < 4) throw new Error('Limite de segmento inválido');
  const chunks: string[] = [];
  let current = '';
  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };
  for (const token of text.match(/\S+\s*|\s+/gu) ?? []) {
    if (current && current.length + token.length > max) flush();
    if (token.length <= max) {
      current += token;
      continue;
    }
    // Uma palavra excecionalmente longa: não separar marcas combinantes da letra.
    for (const cluster of token.match(/\P{M}\p{M}*|\p{M}+/gu) ?? []) {
      if (current && current.length + cluster.length > max) flush();
      current += cluster;
    }
  }
  flush();
  return chunks;
}
