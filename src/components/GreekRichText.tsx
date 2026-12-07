import { Fragment, type ReactNode } from 'react';
import { tokenizeGreekRuns } from '../lib/studyText';

/**
 * Renderiza prosa em português aplicando automaticamente Gentium Plus aos trechos gregos
 * inline (com leve compensação ótica de tamanho), preservando pontuação e quebras de linha.
 * Suporta ainda marcação `**negrito**` (incluindo grego dentro de `**ὁ λόγος**`).
 */
export function GreekRichText({
  text,
  className = '',
  greekClassName = '',
}: {
  text: string;
  className?: string;
  greekClassName?: string;
}): ReactNode {
  const renderRuns = (chunk: string, keyPrefix: string): ReactNode => {
    const runs = tokenizeGreekRuns(chunk);
    return runs.map((run, i) =>
      run.greek ? (
        <span
          key={`${keyPrefix}-${i}`}
          lang="grc"
          className={`font-greek text-[1.09em] font-medium tracking-[0.005em] ${greekClassName}`}
        >
          {run.text}
        </span>
      ) : (
        <Fragment key={`${keyPrefix}-${i}`}>{run.text}</Fragment>
      ),
    );
  };

  if (!text.includes('**')) {
    const runs = tokenizeGreekRuns(text);
    if (runs.length === 1 && !runs[0]!.greek) {
      return <span className={className}>{text}</span>;
    }
    return <span className={className}>{renderRuns(text, 'p')}</span>;
  }

  const segments = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.startsWith('**') && seg.endsWith('**') && seg.length > 4 ? (
          <strong key={i} className="font-semibold text-fg dark:text-parchment">
            {renderRuns(seg.slice(2, -2), `b${i}`)}
          </strong>
        ) : (
          <Fragment key={i}>{renderRuns(seg, `t${i}`)}</Fragment>
        ),
      )}
    </span>
  );
}
