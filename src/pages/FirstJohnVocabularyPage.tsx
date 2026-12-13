import { useState } from 'react';
import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { CURATED_BY_STRONGS } from '../data/curatedLexicon';
import { ONE_JOHN_VOCABULARY } from '../data/letters/oneJohnVocabulary';
import { useProgress } from '../hooks/useProgress';

const map = '/academia/cartas/1joao';
const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
const button = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy disabled:opacity-60';

/** Cartões são partilhados por Strong; a seleção não guarda conclusão da carta. */
export default function FirstJohnVocabularyPage() {
  const { snapshot, repo } = useProgress();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const add = async (strongs: string, surface: string, verseId: string) => {
    const entry = CURATED_BY_STRONGS.get(strongs); if (!entry || busy) return;
    setBusy(strongs); setMessage('');
    try {
      const [, chapter, verse] = verseId.split('.');
      await repo.addWordToSrs({ lemma: entry.lemma, strongs, glossPt: entry.glossPt, lexiconDef: entry.definitionPt, pos: entry.pos, freqNT: entry.freqNT, surface, exampleRef: `1 Jo ${chapter}:${verse}` });
      setMessage(`${entry.lemma} está no SM-2; cartões existentes mantêm o histórico.`);
    } catch { setMessage('Não foi possível adicionar o lema. Tente novamente.'); }
    finally { setBusy(null); }
  };
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo={map} eyebrow="Academia · vocabulário contextual" title="Vocabulário de 1 João" subtitle="Lemas selecionados nos cinco capítulos, com ocorrências em contexto." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><p className="text-sm">Adicione apenas o que desejar. Os cartões são partilhados pelo código Strong e nunca reiniciados por esta seleção; as glossas são pontos de partida, não traduções fixas. A linguagem sobre medo ou amor não invalida sofrimento nem substitui apoio ou cuidados.</p><p className="text-sm">A revisão SM-2 usa apenas cartões existentes, devidos ou por iniciar. Classificá-los altera o agendamento e pode atribuir XP segundo as regras normais; não conclui a carta nem lições.</p><Link className={link} to="/vocabulario/sm2?carta=1joao">Rever seleção de toda a carta →</Link><p role="status" className="text-sm">{message}</p></Card>
    {[1, 2, 3, 4, 5].map(chapter => <Card key={chapter} className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">1 João · capítulo {chapter}</h2><Link className={link} to={`/vocabulario/sm2?carta=1joao&capitulo=${chapter}`}>Rever cartões do capítulo {chapter} →</Link><ul className="space-y-2">{ONE_JOHN_VOCABULARY.filter(item => Number(item.verseId.split('.')[1]) === chapter).map(item => {
      const entry = CURATED_BY_STRONGS.get(item.strongs); if (!entry) return null;
      const exists = Boolean(snapshot.srsCards[item.strongs]);
      return <li key={item.strongs} className="rounded-xl border border-line p-3 text-sm space-y-1"><p><strong lang="grc" className="font-greek text-lg">{item.surface}</strong> · {item.verseId.replaceAll('.', ' ')} · {item.strongs}</p><p lang="grc" className="font-greek text-lg break-words">{item.excerpt}</p><p><span lang="grc">{entry.lemma}</span> · {entry.glossPt}</p><Link className={link} to={`/leitura?verso=${item.verseId}`}>Ler versículo no leitor →</Link><br /><button type="button" className={button} disabled={exists || busy !== null} onClick={() => void add(item.strongs, item.surface, item.verseId)}>{exists ? 'Já no SM-2' : busy === item.strongs ? 'A adicionar…' : 'Adicionar ao SM-2'}</button></li>;
    })}</ul><Link className={link} to={`${map}/revisao${chapter === 1 ? 1 : chapter === 2 ? 2 : chapter + 1}`}>Abrir desafio desta parte →</Link>{chapter === 2 && <><br /><Link className={link} to={`${map}/revisao3`}>Abrir desafio de 1 João 2:12–29 →</Link></>}</Card>)}
    <Link className={link} to={map}>← Voltar ao mapa de 1 João</Link>
  </div>;
}
