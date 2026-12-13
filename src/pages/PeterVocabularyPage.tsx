import { useState } from 'react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { peterVocabulary, type PeterLetter } from '../data/letters/peterVocabulary';
import { useProgress } from '../hooks/useProgress';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
const button = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy disabled:opacity-60';

/** A seleção partilha cartões por Strong; não guarda conclusão das cartas. */
export default function PeterVocabularyPage({ letter }: { letter: PeterLetter }) {
  const { snapshot, repo } = useProgress();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const first = letter === '1pedro';
  const title = first ? '1 Pedro' : '2 Pedro';
  const short = first ? '1 Pe' : '2 Pe';
  const map = `/academia/cartas/${letter}`;
  const chapters = first ? [1, 2, 3, 4, 5] : [1, 2, 3];
  const chapterPaths = first ? ['inicio', 'pedras', 'familia', 'servico', 'pastoreio'] : ['inicio', 'advertencia', 'promessa'];
  const add = async (strongs: string, surface: string, verseId: string) => {
    const entry = CURATED_BY_STRONGS.get(strongs); if (!entry || busy) return;
    setBusy(strongs); setMessage('');
    try {
      const [, chapter, verse] = verseId.split('.');
      await repo.addWordToSrs({ lemma: entry.lemma, strongs, glossPt: entry.glossPt, lexiconDef: entry.definitionPt, pos: entry.pos, freqNT: entry.freqNT, surface, exampleRef: `${short} ${chapter}:${verse}` });
      setMessage(`${entry.lemma} está no SM-2; cartões existentes mantêm o histórico.`);
    } catch { setMessage('Não foi possível adicionar o lema. Tente novamente.'); }
    finally { setBusy(null); }
  };
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo={map} eyebrow="Academia · vocabulário contextual" title={`Vocabulário de ${title}`} subtitle="Lemas selecionados em cada capítulo, com ocorrências em contexto." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><p className="text-sm">Adicione apenas o que desejar. Os cartões são partilhados pelo código Strong e não são reiniciados por esta seleção. As glossas são pontos de partida, não traduções fixas.</p><p className="text-sm">O contexto das cartas não justifica abuso ou discriminação, nem afasta cuidados de saúde. As interpretações e traduções aguardam revisão filológica.</p><p className="text-sm">A revisão SM-2 usa apenas cartões existentes, devidos ou por iniciar. Classificá-los altera o agendamento e pode atribuir XP segundo as regras normais; não conclui a carta nem lições.</p><Link className={link} to={`/vocabulario/sm2?carta=${letter}`}>Rever seleção de toda a carta →</Link><p role="status" className="text-sm">{message}</p></Card>
    {chapters.map(chapter => <Card key={chapter} className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">{title} · capítulo {chapter}</h2><Link className={link} to={`/vocabulario/sm2?carta=${letter}&capitulo=${chapter}`}>Rever cartões do capítulo {chapter} →</Link><ul className="space-y-2">{peterVocabulary(letter).filter(item => Number(item.verseId.split('.')[1]) === chapter).map(item => {
      const entry = CURATED_BY_STRONGS.get(item.strongs); if (!entry) return null;
      const exists = Boolean(snapshot.srsCards[item.strongs]);
      return <li key={item.strongs} className="rounded-xl border border-line p-3 text-sm space-y-1"><p><strong lang="grc" className="font-greek text-lg">{item.surface}</strong> · {item.verseId.replaceAll('.', ' ')} · {item.strongs}</p><p lang="grc" className="font-greek text-lg break-words">{item.excerpt}</p><p><span lang="grc">{entry.lemma}</span> · {entry.glossPt}</p><Link className={link} to={`/leitura?verso=${item.verseId}`}>Ler versículo no leitor →</Link><br /><button type="button" className={button} disabled={exists || busy !== null} onClick={() => void add(item.strongs, item.surface, item.verseId)}>{exists ? 'Já no SM-2' : busy === item.strongs ? 'A adicionar…' : 'Adicionar ao SM-2'}</button></li>;
    })}</ul><div className="flex flex-wrap gap-x-5"><Link className={link} to={`${map}/${chapterPaths[chapter - 1]}`}>Estudar início do capítulo {chapter} →</Link><Link className={link} to="/jogos/leituras">Jogar desafio de leitura →</Link></div></Card>)}
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Exercício na Academia</h2><p className="text-sm">Abra a mesma lição da Academia e regresse a esta seleção; o exercício não bloqueia a leitura.</p><Link className={link} to={`/academia/${first ? 'gr201-u1-l4' : 'gr201-u1-l1'}/workbook?${new URLSearchParams({ retomar: `${map}/vocabulario` })}`}>{first ? 'Praticar 1 Pedro 3:15 · GR201 1.4' : 'Praticar 2 Pedro 3:13 · GR201 1.1'} →</Link></Card>
    <Link className={link} to={map}>← Voltar ao mapa de {title}</Link>
  </div>;
}
