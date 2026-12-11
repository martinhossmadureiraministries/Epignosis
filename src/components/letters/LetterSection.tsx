import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Volume2 } from 'lucide-react';
import { Card, PageHeader, Pill } from '../ui/primitives';
import { getAcademyLessonById } from '../../data/academy';
import { useProgress } from '../../hooks/useProgress';
import type { AcademyBlockId } from '../../lib/academy/types';
import { transliterateGreek } from '../../lib/greekPhonetics';
import { ttsAdapter } from '../../native/tts';
import { letterDraftRepository, type LetterDraft } from '../../repositories/letterDraftRepository';

interface SectionData {
  title: string;
  verses: readonly { verseId: string; reference: string; text: string }[];
  words: readonly { verse: number; surface: string; strongs: number; morph: string; label: string; gloss: string }[];
  explanations: readonly string[];
  relatedLessons: readonly { id: string; block: AcademyBlockId; reason: string }[];
  translations: readonly string[];
}
export interface SectionConfig {
  passage: SectionData; draftId: LetterDraft; returnPath: string; draftInputId: string; reference: string;
  prior: readonly { id: LetterDraft; label: string }[];
  lexicalStrong: string; lexicalLabel: string; grammarNote: string;
  question: string; options: readonly string[]; correct: string; feedback: string; quizName: string;
  practiceStrong: string; practiceGroup: string; practiceLabel: string; practiceCaution: string;
  previous: { path: string; label: string }; next?: { path: string; label: string }; review?: boolean; mapPath?: string; mapLabel?: string; bookShort?: string; chapter?: number; practiceLink?: { path: string; label: string };
}
const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg';
const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';

/** Um único ecrã para trechos com texto e atividades editoriais separados do currículo de assunto. */
export default function LetterSection({ config }: { config: SectionConfig }) {
  const { passage, returnPath } = config;
  const mapPath = config.mapPath ?? '/academia/cartas/2joao';
  const mapLabel = config.mapLabel ?? '2 João';
  const returnQuery = `?${new URLSearchParams({ retomar: returnPath }).toString()}`;
  const { snapshot } = useProgress();
  const [showTranslit, setShowTranslit] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [prior, setPrior] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    let alive = true;
    void Promise.all([...config.prior.map((item) => letterDraftRepository.load(item.id)), letterDraftRepository.load(config.draftId)]).then((values) => {
      if (alive) { setPrior(values.slice(0, -1)); setDraft(values[values.length - 1] ?? ''); setReady(true); }
    }).catch(() => { if (alive) setMessage('Não foi possível abrir os rascunhos locais.'); });
    return () => { alive = false; void ttsAdapter.stop(); };
  }, [config]);
  const save = async () => {
    setSaving(true); setMessage('');
    try { await letterDraftRepository.save(draft, config.draftId); setMessage('Rascunho guardado neste dispositivo.'); }
    catch { setMessage('Não foi possível guardar. Copie o texto antes de sair.'); }
    finally { setSaving(false); }
  };
  const word = selected === null ? null : passage.words[selected];
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo={mapPath} eyebrow="Academia · percurso por texto" title={passage.title} subtitle="Continue a carta, reconhecendo as formas e as relações no contexto." right={<Pill tone="gold">Em revisão</Pill>} />
    <Link className={link} to={mapPath}>← Voltar ao mapa de {mapLabel}</Link>
    <Card className="p-4 sm:p-5 space-y-4"><h2 className="font-display text-2xl font-bold">1 · Ler e ouvir</h2>{passage.verses.map((v) => <section key={v.verseId} className="space-y-2"><h3 className="font-bold text-sm">{v.reference}</h3><p className="font-greek text-2xl leading-relaxed break-words" lang="grc">{v.text}</p><button className={secondary} type="button" onClick={() => void ttsAdapter.speak({ text: v.text, lang: 'el-GR' })}><Volume2 className="inline h-4 w-4" /> Ouvir {v.reference}</button>{showTranslit && <p className="text-sm break-words"><strong>Apoio aproximado:</strong> {v.text.split(/\s+/).map((part) => transliterateGreek(part)).join(' ')}</p>}<Link className={`${link} text-sm`} to={`/leitura?verso=${v.verseId}`}>Abrir capítulo de {v.reference} →</Link></section>)}<button type="button" className={secondary} aria-expanded={showTranslit} onClick={() => setShowTranslit(!showTranslit)}>{showTranslit ? 'Ocultar transliteração' : 'Mostrar transliteração'}</button><p className="text-xs text-muted">A transliteração é apoio aproximado; a voz depende das definições e pode ser experimental.</p></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">2 · Palavras e formas em contexto</h2><p className="text-sm text-muted">Toque numa forma; a análise corresponde a esta ocorrência no corpus.</p><div className="flex flex-wrap gap-2">{passage.words.map((item, i) => <button key={`${item.verse}-${item.surface}`} type="button" className={`${secondary} font-greek text-lg ${selected === i ? 'border-gold ring-2 ring-gold' : ''}`} aria-pressed={selected === i} onClick={() => setSelected(i)} lang="grc">{item.surface}</button>)}</div>{word && <div role="status" className="rounded-xl border border-line p-3 text-sm space-y-1"><p><strong lang="grc" className="font-greek text-xl">{word.surface}</strong> · {config.bookShort ?? '2 Jo'} {config.chapter ?? 1}:{word.verse} · G{word.strongs}</p><p>{word.label} · {word.morph}</p><p>{word.gloss}</p></div>}<p className="text-sm">{config.grammarNote}</p><div className="flex flex-wrap gap-x-5"><Link className={link} to={`/vocabulario/lexico?strongs=${config.lexicalStrong}`}>{config.lexicalLabel} →</Link><Link className={link} to="/vocabulario/sm2">Rever cartões existentes →</Link></div></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">3 · Construir o sentido</h2><ul className="list-disc pl-5 space-y-2 text-sm">{passage.explanations.map((item) => <li key={item}>{item}</li>)}</ul><p className="text-xs text-muted">A sintaxe orienta a leitura, mas não resolve sozinha todas as questões de interpretação.</p></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">4 · Lições relacionadas</h2><p className="text-sm text-muted">São as mesmas lições por assunto e os mesmos registos de conclusão da Academia.</p><ul className="space-y-2">{passage.relatedLessons.map((ref) => { const lesson = getAcademyLessonById(ref.id); if (!lesson) return null; return <li key={ref.id} className="rounded-xl border border-line p-3 text-sm"><p className="font-bold">{lesson.code} · {lesson.title}</p><p className="text-muted">{ref.reason} · {snapshot.academyProgress[ref.id]?.completed ? 'Concluída' : 'Ainda não concluída'}</p><Link className={link} to={`/academia/${ref.id}/${ref.block}${returnQuery}`}>Abrir lição e voltar à carta →</Link></li>; })}</ul></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">5 · Praticar</h2><fieldset><legend className="text-sm font-bold">{config.question}</legend>{config.options.map((choice) => <label key={choice} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name={config.quizName} value={choice} checked={answer === choice} onChange={() => { setAnswer(choice); setChecked(false); }} />{choice}</label>)}</fieldset><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar resposta</button><p role="status" className="text-sm">{checked && (!answer ? 'Escolha uma resposta.' : `${answer === config.correct ? 'Correto!' : 'Reveja a forma no contexto:'} ${config.feedback}`)}</p><Link className={link} to={`/treino/verbos?strongs=${config.practiceStrong}&grupo=${config.practiceGroup}&${new URLSearchParams({ retomar: returnPath }).toString()}`}>{config.practiceLabel} →</Link><p className="text-xs text-muted">Prática de sessão, sem alterar cartões, XP ou conclusão. {config.practiceCaution}</p>{config.practiceLink && <Link className={link} to={config.practiceLink.path}>{config.practiceLink.label} →</Link>}</Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">6 · Continuar a sua tradução</h2><p className="text-sm">{config.prior.length ? 'Consulte os rascunhos guardados e traduza este trecho separadamente. Guardar este trecho não substitui os anteriores.' : 'Traduza o trecho e guarde o rascunho antes de sair.'}</p>{config.prior.map((item, i) => <div key={item.id} className="rounded-xl border border-line p-3 text-sm"><strong>Rascunho guardado de {item.label}</strong><p className="whitespace-pre-wrap break-words mt-1">{!ready ? 'A abrir…' : prior[i] || 'Ainda não guardou um rascunho deste trecho.'}</p></div>)}<label htmlFor={config.draftInputId} className="block text-sm">A sua tradução de {config.reference}</label><textarea id={config.draftInputId} className="w-full min-w-0 min-h-32 rounded-xl border border-line bg-card p-3 text-fg" maxLength={30000} value={draft} disabled={!ready} onChange={(event) => { setDraft(event.target.value); setMessage('Alterações ainda não guardadas.'); }} /><div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={!ready || saving} onClick={() => void save()}>Guardar rascunho</button><button type="button" className={secondary} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>{revealed ? 'Ocultar propostas' : 'Comparar propostas'}</button></div><p role="status" className="text-sm">{message}</p>{revealed && <div className="space-y-2 text-sm"><p className="font-bold">Duas propostas em revisão, não uma resposta única:</p>{passage.translations.map((text) => <p key={text} className="rounded-lg border border-line p-3">{text}</p>)}<p>Outras opções podem ser fundamentadas; a tradução não é avaliada automaticamente.</p></div>}<p className="text-xs text-muted">Guarde antes de sair. Os rascunhos ficam no dispositivo, são incluídos no backup e não alteram XP nem conclusão.</p></Card>
    {config.review && <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">7 · Rever a carta inteira</h2><p className="text-sm">Os 13 versículos estão disponíveis em revisão. Os quatro rascunhos anteriores aparecem acima, seguidos do campo deste trecho: releia-os por ordem e guarde as alterações antes de sair.</p><ol className="list-decimal pl-5 space-y-2 text-sm"><li>Quem escreve e a quem se dirige? Compare os vv. 1–3 e 13 sem presumir uma identificação única.</li><li>Como se relacionam verdade, amor e mandamento nos vv. 4–6?</li><li>Como a advertência dos vv. 7–11 se liga ao ensino e à permanência? Distinga texto e interpretação.</li><li>Como o desejo de encontro e a alegria no v. 12 encerram a carta?</li></ol><p className="text-xs text-muted">Esta revisão é aberta, sem nota ou conclusão automática; ler a carta inteira não equivale a dominar todas as formas. O texto e as propostas aguardam revisão filológica.</p><Link className={link} to="/academia/cartas/2joao">Voltar ao mapa e reler desde o início →</Link></Card>}
    <div className="flex flex-wrap gap-x-6"><Link className={link} to={config.previous.path}>← {config.previous.label}</Link>{config.next && <Link className={link} to={config.next.path}>{config.next.label} →</Link>}</div>
  </div>;
}
