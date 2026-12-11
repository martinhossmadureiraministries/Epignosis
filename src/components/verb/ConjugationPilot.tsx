import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Card } from '../ui/primitives';
import { CONJUGATION_PILOT, PILOT_BY_WORKSHOP_MODEL, PILOT_INFO, matchPilotAttestation, pilotLessonFor, type PilotForm, type PilotParadigm, type PilotVerb } from '../../lib/conjugationPilot';
import { collectCorpusVerbForms, verbGroupLabel, type VerbCorpusForm } from '../../lib/verbCorpus';
import { gradeDeclension, type CompactVerse } from '../../lib/declension';
import { VERB_PERSON_LABEL, VERB_PERSONS, type VerbPerson } from '../../lib/verbWorkshop';

const primary = 'min-h-11 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold dark:bg-gold dark:text-navy';
const secondary = 'min-h-11 rounded-xl border border-line bg-card px-4 py-2 text-sm font-bold text-fg hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';
const field = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-gold';

function PilotPractice({ paradigm }: { paradigm: PilotParadigm }) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [grade, setGrade] = useState<ReturnType<typeof gradeDeclension> | null>(null);
  const person = VERB_PERSONS[step]!;
  const forms = paradigm.cells[person];
  const next = () => { setStep((step + 1) % 6); setAnswer(''); setGrade(null); };
  return <section className="rounded-xl border border-line p-3 space-y-2" aria-labelledby="pilot-practice-title">
    <h4 id="pilot-practice-title" className="font-bold">Praticar este recorte</h4>
    <p className="text-xs text-muted">Pessoa {step + 1}/6 · aceita apenas as variantes deste protótipo, ainda em revisão.</p>
    {forms.length ? <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); setGrade(gradeDeclension(answer, forms.map((f) => f.form))); }}>
      <label htmlFor="pilot-answer" className="block text-sm font-bold">Escreva a {VERB_PERSON_LABEL[person]}:</label>
      <div className="flex flex-wrap gap-2"><input id="pilot-answer" lang="grc" autoCapitalize="none" autoCorrect="off" className={`${field} flex-1`} value={answer} onChange={(event) => { setAnswer(event.target.value); setGrade(null); }} /><button className={primary} type="submit">Verificar no modelo</button></div>
      <div role="status" className="text-sm">{grade === 'empty' && 'Escreva uma forma antes de verificar.'}{grade === 'exact' && <strong className="text-success">Coincide com o modelo em revisão.</strong>}{grade === 'diacritics' && <>Grafia próxima; reveja diacríticos. Modelo: <span lang="grc" className="font-greek">{forms.map((f) => f.form).join(' / ')}</span>.</>}{grade === 'wrong' && <>Não coincide com as formas deste recorte; outra variante pode existir. Modelo: <span lang="grc" className="font-greek">{forms.map((f) => f.form).join(' / ')}</span>.</>}</div>
    </form> : <p className="text-sm text-muted">Sem dados para esta pessoa no protótipo; não se conclui que a forma não exista.</p>}
    <button className={secondary} type="button" onClick={next}>{step === 5 ? 'Recomeçar pessoas' : 'Próxima pessoa do modelo'}</button>
  </section>;
}

function ModelForm({ form, person, group, observed }: { form: PilotForm; person: VerbPerson; group: string; observed: VerbCorpusForm[] | null }) {
  const found = observed ? matchPilotAttestation(form.form, group, person, observed) : [];
  return <li className="text-sm break-words"><span lang="grc" className="font-greek text-lg font-bold">{form.form}</span> · <span className="text-xs text-muted">{form.origin === 'override' ? 'exceção lexical do motor' : 'gerada pelo motor'}</span>{observed && (found.length ? <> · <span className="text-success">grafia e etiqueta no corpus</span> <Link className="font-bold underline text-burgundy dark:text-gold" to={`/leitura?verso=${found[0]!.source.verseId}`}>{found[0]!.source.label}</Link></> : <span className="text-muted"> · sem correspondência exata nesta etiqueta</span>)}</li>;
}

function PilotSelection({ verb, initialGroup }: { verb: PilotVerb; initialGroup: string }) {
  const [group, setGroup] = useState(verb.paradigms.some((p) => p.group === initialGroup) ? initialGroup : verb.paradigms[0]!.group);
  const [showTable, setShowTable] = useState(false);
  const [corpus, setCorpus] = useState<CompactVerse[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const paradigm = verb.paradigms.find((p) => p.group === group)!;
  const info = PILOT_INFO[verb.strongs]!;
  const observed = useMemo(() => corpus ? collectCorpusVerbForms(verb.strongs, corpus) : null, [corpus, verb.strongs]);
  const compare = async () => {
    setLoading(true); setError(false);
    try { const data = await import('../../data/generated/ntCompactCorpus.json'); setCorpus(data.default as CompactVerse[]); setShowTable(true); }
    catch { setError(true); }
    finally { setLoading(false); }
  };
  return <div className="space-y-4">
    <div><h3 className="font-display text-xl font-bold"><span lang="grc" className="font-greek">{verb.lemma}</span> · {info.gloss} · {verb.strongs}</h3><p className="text-xs text-muted">{info.family} · formas de referência selecionadas, não uma lista completa de partes principais.</p></div>
    <p className="text-sm">{info.guidance}</p>
    <div className="rounded-xl border border-line p-3 space-y-1"><h4 className="text-sm font-bold">Compare as formas de referência</h4><ul className="space-y-1">{info.anchors.map((anchor) => {
      const forms = verb.paradigms.find((p) => p.group === anchor.group)?.cells[anchor.person] ?? [];
      return <li key={`${anchor.group}-${anchor.person}`} className="text-sm">{anchor.label} · {VERB_PERSON_LABEL[anchor.person]}: <span className="font-greek font-bold" lang="grc">{forms.length ? forms.map((f) => f.form).join(' / ') : 'sem dados'}</span></li>;
    })}</ul></div>
    <label className="block text-sm font-bold" htmlFor="pilot-group">Tempo e voz do recorte didático</label>
    <select id="pilot-group" className={field} value={group} onChange={(event) => { setGroup(event.target.value); setShowTable(false); }}>{verb.paradigms.map((p) => <option key={p.group} value={p.group}>{verbGroupLabel(p.group)} · {p.group}</option>)}</select>
    <PilotPractice key={group} paradigm={paradigm} />
    <div className="flex flex-wrap gap-2"><button type="button" className={secondary} aria-expanded={showTable} onClick={() => setShowTable(!showTable)}>{showTable ? 'Ocultar quadro do modelo' : 'Mostrar quadro do modelo'}</button>{!corpus && <button type="button" className={secondary} disabled={loading} onClick={() => void compare()}>{loading ? 'A comparar…' : 'Comparar grafias com o NT'}</button>}</div>
    {loading && <p role="status" className="text-sm text-muted">A abrir o corpus local…</p>}{error && <p role="alert" className="text-sm text-danger">Não foi possível abrir o corpus; tente novamente.</p>}
    {observed && <p className="text-xs text-muted">Comparação por Strong, grafia NFC exata sem distinção entre maiúsculas e minúsculas, tempo, voz, modo e pessoa no SBLGNT/MorphGNT. Outras grafias, acentos contextuais ou etiquetas não contam como correspondência; a ausência não invalida a forma.</p>}
    {showTable && <div className="grid gap-2 sm:grid-cols-2">{VERB_PERSONS.map((person) => <div key={person} className="rounded-xl border border-line p-3 min-w-0"><h4 className="text-xs font-bold uppercase text-muted">{VERB_PERSON_LABEL[person]}</h4>{paradigm.cells[person].length ? <ul className="space-y-1 mt-1">{paradigm.cells[person].map((f) => <ModelForm key={f.form} form={f} person={person} group={group} observed={observed} />)}</ul> : <p className="text-sm text-muted">Sem dados no protótipo.</p>}</div>)}</div>}
    <Link className="inline-flex min-h-10 items-center text-sm font-bold underline text-burgundy dark:text-gold" to={`/academia/${pilotLessonFor(verb.strongs, group)}/exposicao`}>Estudar este tema na Academia →</Link>
  </div>;
}

export function ConjugationPilot({ workshopModel, initialStrong, initialGroup }: { workshopModel?: string; initialStrong?: string; initialGroup?: string }) {
  const strongsParam = initialStrong?.toUpperCase() ?? '';
  const preferred = CONJUGATION_PILOT.verbs.find((verb) => verb.strongs === strongsParam);
  const initial = (workshopModel && PILOT_BY_WORKSHOP_MODEL[workshopModel]) || (preferred ? { strongs: preferred.strongs, group: preferred.paradigms.find((item) => item.group === initialGroup)?.group ?? preferred.paradigms[0]!.group } : { strongs: 'G3089', group: 'PAI' });
  const [strongs, setStrongs] = useState(initial.strongs);
  const verb = CONJUGATION_PILOT.verbs.find((v) => v.strongs === strongs)!;
  return <Card className="p-4 sm:p-5 space-y-4" id="conjugador-piloto">
    <div><h2 className="font-display text-2xl font-bold">Conjugador piloto · {CONJUGATION_PILOT.verbs.length} verbos</h2><p className="text-sm text-muted mt-1">Um recorte offline para aprender a comparar temas, pessoas e formas, ligado às lições GR201.</p></div>
    <p className="text-sm">As formas foram produzidas pelo motor <strong>greek-inflexion-eee</strong> ou usam as suas exceções lexicais; são <strong>hipóteses em revisão especializada</strong>, não paradigmas aprovados. Não se gera conjugação para verbos fora desta lista nem para tempos e vozes não incluídos.</p>
    <p className="text-xs text-muted">O motor pode sobregerar formas; por isso só são expostos recortes escolhidos. A lista não é um conjugador universal. Dados derivados de MorphGNT, CC BY-SA 3.0; atribuições e condições constam da documentação.</p>
    <label htmlFor="pilot-verb" className="block text-sm font-bold">Escolha o verbo piloto</label><select id="pilot-verb" className={field} value={strongs} onChange={(event) => setStrongs(event.target.value)}>{CONJUGATION_PILOT.verbs.map((v) => <option value={v.strongs} key={v.strongs}>{v.lemma} · {PILOT_INFO[v.strongs]?.gloss} · {v.strongs}</option>)}</select>
    <PilotSelection key={strongs} verb={verb} initialGroup={strongs === initial.strongs ? initial.group : ''} />
  </Card>;
}
