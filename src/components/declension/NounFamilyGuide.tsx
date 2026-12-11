import { useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../ui/primitives';
import { getBookByOrder } from '../../data/ntBooks';
import { DECLENSION_DIAGNOSTICS, NOUN_FAMILIES, identifyNounClue, type NounDeclension } from '../../lib/nounDeclensionGuide';

const button = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';

function NounClues() {
  const [nominative, setNominative] = useState('');
  const [genitive, setGenitive] = useState('');
  const [result, setResult] = useState<ReturnType<typeof identifyNounClue> | null>(null);
  const [missing, setMissing] = useState(false);
  return <section className="space-y-3 rounded-xl border border-line p-3 sm:p-4" aria-labelledby="clues-title">
    <h3 id="clues-title" className="font-bold text-lg">Investigar um par de formas</h3>
    <p className="text-sm text-muted">Indique um substantivo no nominativo e no genitivo singular, sem artigo: por exemplo, λόγος / λόγου ou ὄρος / ὄρους. A ferramenta só reconhece algumas terminações e não confirma a identidade das palavras.</p>
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!nominative.trim() || !genitive.trim()) { setMissing(true); setResult(null); return; } setMissing(false); setResult(identifyNounClue(nominative, genitive)); }}>
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">Nominativo singular<input className={`${field} mt-1`} lang="grc" autoCapitalize="none" autoCorrect="off" value={nominative} onChange={(e) => { setNominative(e.target.value); setResult(null); setMissing(false); }} placeholder="λόγος" /></label><label className="text-sm font-bold">Genitivo singular<input className={`${field} mt-1`} lang="grc" autoCapitalize="none" autoCorrect="off" value={genitive} onChange={(e) => { setGenitive(e.target.value); setResult(null); setMissing(false); }} placeholder="λόγου" /></label></div>
      <button className={button}>Investigar pistas</button>
    </form>
    <div aria-live="polite" className="text-sm">{missing && <p>Indique as duas formas antes de investigar.</p>}{result && <p><strong>{result.candidates.length ? `Pista: ${result.candidates.join(' ou ')} declinação.` : 'Sem identificação segura.'}</strong> {result.reason} Uma semelhança de terminações não prova que as formas pertençam ao mesmo lema nem garante a declinação. A pesquisa ignora diacríticos e não gera o paradigma.</p>}</div>
  </section>;
}

function Diagnostic() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<NounDeclension | null>(null);
  const [checked, setChecked] = useState(false);
  const q = DECLENSION_DIAGNOSTICS[index]!;
  return <section className="space-y-3 rounded-xl border border-line p-3 sm:p-4" aria-labelledby="diagnostic-title">
    <h3 id="diagnostic-title" className="font-bold text-lg">Treinar identificação</h3>
    <p className="text-sm text-muted">Com nominativo, genitivo e género conhecidos, escolha a declinação destes exemplos específicos.</p>
    <p className="text-xs font-bold text-muted">Questão {index + 1} de {DECLENSION_DIAGNOSTICS.length}</p>
    <fieldset><legend className="font-bold mb-2">Qual é a declinação de <span className="font-greek text-xl" lang="grc">{q.display}</span>?</legend><div className="flex flex-wrap gap-2">{(['1.ª', '2.ª', '3.ª'] as const).map((x) => <label key={x} className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm"><input type="radio" name="declension-diagnostic" value={x} checked={selected === x} onChange={() => { setSelected(x); setChecked(false); }} className="h-5 w-5 accent-burgundy" />{x} declinação</label>)}</div></fieldset>
    <div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={() => setChecked(true)}>Verificar declinação</button><button type="button" className={secondary} onClick={() => { setIndex((index + 1) % DECLENSION_DIAGNOSTICS.length); setSelected(null); setChecked(false); }}>{index === DECLENSION_DIAGNOSTICS.length - 1 ? 'Recomeçar identificação' : 'Próxima palavra'}</button></div>
    <div aria-live="polite" className="text-sm">{checked && (selected === null ? <p>Escolha uma declinação.</p> : <p><strong>{selected === q.correct ? 'Correto!' : `Reveja: ${q.correct} declinação.`}</strong> {q.explanation}</p>)}</div>
    <p className="text-xs text-muted">Formas em contexto: {q.evidence.map((ev, i) => { const book = getBookByOrder(ev.book); return book ? <span key={`${ev.book}-${ev.chapter}-${ev.verse}`}>{i > 0 ? ' · ' : ''}<Link className="font-semibold underline text-burgundy dark:text-gold" to={`/leitura?verso=${book.code}.${ev.chapter}.${ev.verse}`}>{book.abbr} {ev.chapter}:{ev.verse}</Link> <span className="font-greek" lang="grc">{ev.surface}</span></span> : null; })}. Os links abrem o capítulo.</p>
  </section>;
}

export function NounFamilyGuide({ onChooseModel }: { onChooseModel: (id: string) => void }) {
  return <Card className="p-4 sm:p-5 space-y-4"><div><h2 className="font-display text-2xl font-bold">1 · Mapa das declinações</h2><p className="text-sm text-muted mt-1">Descubra famílias, aprenda exceções e use o genitivo como pista do tema, não como adivinhação.</p></div>
    <div className="rounded-xl bg-card-alt/25 border border-line p-3 text-sm space-y-2"><p><strong>Roteiro:</strong> 1. Confirme que a palavra é um substantivo. 2. Procure nominativo, genitivo e género no léxico. 3. Compare uma família e descubra o tema. 4. Verifique acento, casos coincidentes e exemplos reais. 5. Confirme formas raras ou irregulares num léxico.</p><p>Adjetivos, pronomes, particípios, nomes próprios e palavras indeclináveis exigem atenção própria. Uma palavra flexionada pode ter várias análises; o contexto decide entre possibilidades.</p></div>
    <details className="rounded-xl border border-line p-3"><summary className="cursor-pointer min-h-10 font-bold">Abrir mapa de famílias e exceções</summary><div className="grid gap-3 sm:grid-cols-2 mt-3">{NOUN_FAMILIES.map((family) => <article key={family.title} className="rounded-lg border border-line p-3 space-y-2 min-w-0"><h3 className="font-bold">{family.title}</h3><p className="font-greek text-xl break-words" lang="grc">{family.example}</p><p className="text-sm">{family.rule}</p><p className="text-xs text-muted"><strong>Cuidado:</strong> {family.caution}</p><div className="flex flex-wrap items-center gap-2"><button className={secondary} type="button" onClick={() => onChooseModel(family.modelId)}>Treinar {family.example.split(' · ')[0]}</button><Link className="inline-flex min-h-10 items-center text-xs font-bold underline text-burgundy dark:text-gold" to={`/academia/${family.lesson}`}>Ver lição</Link></div></article>)}</div></details>
    <NounClues /><Diagnostic /><p className="text-xs text-muted">O mapa não cobre todos os padrões, dialetos, épocas ou palavras. Não substitui léxico especializado nem garante formas ausentes ou domínio completo.</p>
  </Card>;
}
