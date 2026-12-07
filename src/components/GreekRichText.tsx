import { Fragment, type ReactNode } from 'react';
import { tokenizeGreekRuns } from '../lib/studyText';

/**
 * Renderiza prosa em português aplicando automaticamente Gentium Plus aos trechos gregos
 * inline (com leve compensação ótica de tamanho), preservando pontuação e quebras de linha.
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
  const runs = tokenizeGreekRuns(text);
  if (runs.length === 1 && !runs[0]!.greek) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={className}>
      {runs.map((run, i) =>
        run.greek ? (
          <span
            key={i}
            lang="grc"
            className={`font-greek text-[1.09em] font-medium tracking-[0.005em] ${greekClassName}`}
          >
            {run.text}
          </span>
        ) : (
          <Fragment key={i}>{run.text}</Fragment>
        ),
      )}
    </span>
  );
}
