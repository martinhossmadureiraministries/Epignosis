import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Volume2 } from 'lucide-react';
import { Card, PageHeader, Pill } from '../components/ui/primitives';
import { TWO_JOHN_GREETING as passage } from '../data/letters/twoJohn';
import { getAcademyLessonById } from '../data/academy';
import { useProgress } from '../hooks/useProgress';
import { transliterateGreek } from '../lib/greekPhonetics';
import { ttsAdapter } from '../native/tts';
import { letterDraftRepository } from '../repositories/letterDraftRepository';

const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg';
const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
const returnPath = '/academia/cartas/2joao/saudacao';
const returnQuery = `?${new URLSearchParams({ retomar: returnPath }).toString()}`;

export default function LetterGreetingPage() {
  const { snapshot } = useProgress();
  const [showTranslit, setShowTranslit] = useState(false);
  const [wordIndex, setWordIndex] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [prior, setPrior] = useState('');
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.all([letterDraftRepository.load('1'), letterDraftRepository.load('2-3')]).then(([previous, current]) => {
      if (active) { setPrior(previous); setDraft(current); setReady(true); }
    }).catch(() => { if (active) setMessage('Não foi possível abrir os rascunhos locais.'); });
    return () => { active = false; void ttsAdapter.stop(); };
  }, []);
  const save = async () => {
    setSaving(true); setMessage('');
    try { await letterDraftRepository.save(draft, '2-3'); setMessage('Rascunho guardado neste dispositivo.'); }
    catch { setMessage('Não foi possível guardar. Copie o texto antes de sair.'); }
    finally { setSaving(false); }
  };
  const word = wordIndex === null ? null : passage.words[wordIndex];
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia/cartas/2joao" eyebrow="Academia · percurso por texto" title="2 João 1:2–3 · A verdade e a saudação" subtitle="Continue a frase iniciada no versículo 1 e estude a saudação." right={<Pill tone="gold">Em revisão</Pill>} />
    <Link className={link} to="/academia/cartas/2joao">← Voltar a 2 João 1:1 e ao mapa da carta</Link>
    <Card className="p-4 sm:p-5 space-y-4"><h2 className="font-display text-2xl font-bold">1 · Ler e ouvir</h2>{passage.verses.map((v) => <section key={v.verseId} className="space-y-2"><h3 className="font-bold text-sm">{v.reference}</h3><p className="font-greek text-2xl leading-relaxed break-words" lang="grc">{v.text}</p><button className={secondary} type="button" onClick={() => void ttsAdapter.speak({ text: v.text, lang: 'el-GR' })}><Volume2 className="inline h-4 w-4" /> Ouvir {v.reference}</button>{showTranslit && <p className="text-sm break-words"><strong>Apoio aproximado:</strong> {v.text.split(/\s+/).map((part) => transliterateGreek(part)).join(' ')}</p>}<Link className={`${link} text-sm`} to={`/leitura?verso=${v.verseId}`}>Abrir capítulo de {v.reference} →</Link></section>)}<button type="button" className={secondary} aria-expanded={showTranslit} onClick={() => setShowTranslit(!showTranslit)}>{showTranslit ? 'Ocultar transliteração' : 'Mostrar transliteração'}</button><p className="text-xs text-muted">A transliteração é apoio aproximado; a voz depende das definições e pode ser experimental.</p></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">2 · Palavras e formas em contexto</h2><p className="text-sm text-muted">Toque numa forma; a análise é a da ocorrência indicada no corpus. A glossa não substitui o contexto.</p><div className="flex flex-wrap gap-2">{passage.words.map((item, i) => <button key={`${item.verse}-${item.surface}`} type="button" className={`${secondary} font-greek text-lg ${wordIndex === i ? 'border-gold ring-2 ring-gold' : ''}`} aria-pressed={wordIndex === i} onClick={() => setWordIndex(i)} lang="grc">{item.surface}</button>)}</div>{word && <div role="status" className="rounded-xl border border-line p-3 text-sm space-y-1"><p><strong lang="grc" className="font-greek text-xl">{word.surface}</strong> · 2 Jo 1:{word.verse} · G{word.strongs}</p><p>{word.label} · {word.morph}</p><p>{word.gloss}</p></div>}<p className="text-sm">Em <span lang="grc" className="font-greek">τὴν ἀλήθειαν τὴν μένουσαν</span>, o artigo e o particípio ajudam a descrever a verdade: «a verdade que permanece». Este exemplo introduz o particípio; não apresenta todo o seu sistema.</p><div className="flex flex-wrap gap-x-5"><Link className={link} to="/vocabulario/lexico?strongs=G225">Consultar ἀλήθεια no léxico →</Link><Link className={link} to="/vocabulario/sm2">Rever cartões existentes →</Link></div></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">3 · Construir o sentido</h2><ul className="list-disc pl-5 space-y-2 text-sm"><li><span lang="grc" className="font-greek">διὰ τὴν ἀλήθειαν</span> retoma a verdade do versículo 1: «por causa da verdade».</li><li><span lang="grc" className="font-greek">τὴν μένουσαν ἐν ἡμῖν</span> descreve essa verdade: «que permanece em nós». O particípio concorda em caso, número e género com ἀλήθειαν.</li><li><span lang="grc" className="font-greek">μεθ’ ἡμῶν ἔσται</span> significa «estará connosco»: o corpus etiqueta ἔσται como futuro médio de εἰμί, sem exigir tradução passiva.</li><li>No v. 3, graça, misericórdia e paz aparecem após o verbo singular <span lang="grc">ἔσται</span>; em português pode ser mais natural dizer «estarão connosco». A ordem e a concordância das duas línguas não precisam ser copiadas mecanicamente.</li></ul><p className="text-xs text-muted">A ligação de cada expressão e as opções de tradução merecem ser lidas no contexto completo da carta.</p></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">4 · Lições relacionadas</h2><p className="text-sm text-muted">São as mesmas lições por assunto, com o seu progresso já existente.</p><ul className="space-y-2">{passage.relatedLessons.map((ref) => { const lesson = getAcademyLessonById(ref.id); if (!lesson) return null; return <li key={ref.id} className="rounded-xl border border-line p-3 text-sm"><p className="font-bold">{lesson.code} · {lesson.title}</p><p className="text-muted">{ref.reason} · {snapshot.academyProgress[ref.id]?.completed ? 'Concluída' : 'Ainda não concluída'}</p><Link className={link} to={`/academia/${ref.id}/${ref.block}${returnQuery}`}>Abrir lição e voltar à carta →</Link></li>; })}</ul></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">5 · Praticar</h2><fieldset><legend className="text-sm font-bold">Em 2 João 1:2, a que palavra se liga μένουσαν?</legend>{['À verdade: ἀλήθειαν', 'À paz: εἰρήνη', 'Ao presbítero: πρεσβύτερος'].map((choice) => <label key={choice} className="flex gap-2 items-center min-h-11 text-sm"><input type="radio" name="greeting-quiz" value={choice} checked={answer === choice} onChange={() => { setAnswer(choice); setChecked(false); }} />{choice}</label>)}</fieldset><button type="button" className={primary} onClick={() => setChecked(true)}>Verificar resposta</button><p role="status" className="text-sm">{checked && (!answer ? 'Escolha uma resposta.' : answer === 'À verdade: ἀλήθειαν' ? 'Correto! μένουσαν concorda com ἀλήθειαν: acusativo feminino singular.' : 'Reveja a concordância: μένουσαν liga-se a ἀλήθειαν, acusativo feminino singular.')}</p><p className="text-xs text-muted">Prática de sessão, sem alteração de cartões, XP ou conclusão.</p></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">6 · Continuar a sua tradução</h2><p className="text-sm">Consulte o rascunho guardado do versículo 1 e traduza os versículos 2–3 no campo separado. Guardar um não substitui o outro.</p><div className="rounded-xl border border-line p-3 text-sm"><strong>Rascunho guardado de 2 Jo 1:1</strong><p className="whitespace-pre-wrap break-words mt-1">{!ready ? 'A abrir…' : prior || 'Ainda não guardou um rascunho do versículo 1.'}</p><Link className={link} to="/academia/cartas/2joao">Voltar ao versículo 1 →</Link></div><label htmlFor="greeting-draft" className="block text-sm">A sua tradução de 2 Jo 1:2–3</label><textarea id="greeting-draft" className="w-full min-w-0 min-h-32 rounded-xl border border-line bg-card p-3 text-fg" maxLength={30000} value={draft} disabled={!ready} onChange={(event) => { setDraft(event.target.value); setMessage('Alterações ainda não guardadas.'); }} /><div className="flex flex-wrap gap-2"><button type="button" className={primary} disabled={!ready || saving} onClick={() => void save()}>Guardar rascunho</button><button type="button" className={secondary} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>{revealed ? 'Ocultar propostas' : 'Comparar propostas'}</button></div><p role="status" className="text-sm">{message}</p>{revealed && <div className="space-y-2 text-sm"><p className="font-bold">Duas propostas em revisão, não uma resposta única:</p>{passage.translations.map((text) => <p key={text} className="rounded-lg border border-line p-3">{text}</p>)}<p>Podem existir outras opções fundamentadas; não há avaliação automática da tradução.</p></div>}<p className="text-xs text-muted">Guarde antes de sair. Ambos os rascunhos são locais e incluídos no backup; não alteram XP nem conclusão.</p></Card>
    <Link className={link} to="/academia/cartas/2joao/verdade">Continuar para 2 João 1:4–6 →</Link>
  </div>;
}
