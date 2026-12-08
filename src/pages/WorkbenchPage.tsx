import { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  FileSignature,
  GitBranch,
  Languages,
  NotebookPen,
  Plus,
  Save,
  Search,
  ShieldAlert,
  Trash2,
  Wrench,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { SpeakGreekButton } from '../components/academy/ReaderVerseFlow';
import { GreekRichText } from '../components/GreekRichText';
import {
  Callout,
  Card,
  PageHeader,
  Pill,
  PrimaryButton,
  SecondaryButton,
  SegmentedControl,
} from '../components/ui/primitives';
import {
  FALLACY_GUIDE,
  GLOSSARY_TERMS,
  PERIOD_SKELETONS,
  TRANSLATION_CASES,
  type GlossaryDomain,
  type PeriodSkeleton,
  type TranslationDecisionCase,
} from '../data/academy/bancadaData';
import { getBookByCode } from '../data/ntBooks';
import { getNativeChapter, getNativeVerseById } from '../db/nativeCorpusRepository';
import { useProgress } from '../hooks/useProgress';
import type { NotebookEntry } from '../lib/academy/records';
import { normalizeGreekAnswer } from '../lib/academy/engine';
import type { NtVerse } from '../lib/morphGntParser';
import { academyRepository } from '../repositories/academyRepository';

type WorkbenchTab = 'caderno' | 'glossario' | 'falacias' | 'periodos' | 'decisoes';

const TABS: Array<{ value: WorkbenchTab; label: string; icon: typeof NotebookPen }> = [
  { value: 'caderno', label: 'Caderno', icon: NotebookPen },
  { value: 'glossario', label: 'Glossário EN→PT', icon: Languages },
  { value: 'falacias', label: 'Anti-Falácias', icon: ShieldAlert },
  { value: 'periodos', label: 'Períodos longos', icon: GitBranch },
  { value: 'decisoes', label: 'Decisões GR602/604', icon: FileSignature },
];

function isTab(v: string | undefined): v is WorkbenchTab {
  return Boolean(v && TABS.some((t) => t.value === v));
}

export default function WorkbenchPage() {
  const { aba } = useParams<{ aba?: string }>();
  const navigate = useNavigate();
  const { snapshot } = useProgress();
  if (aba && !isTab(aba)) return <Navigate to="/bancada/caderno" replace />;
  const tab: WorkbenchTab = isTab(aba) ? aba : 'caderno';
  const notesCount = Object.keys(snapshot.notebookEntries).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Mesa de trabalho filológica · 100% local"
        title="Bancada"
        subtitle="Caderno exegético, terminologia EN→PT para a sua bibliografia, guia anti-falácias, esqueletos de períodos longos e registo justificado de decisões textuais e tradutórias."
        right={<Pill tone="gold"><Wrench className="h-3 w-3" /> {notesCount} nota(s) no Caderno</Pill>}
      />

      <SegmentedControl
        value={tab}
        onChange={(next) => navigate(`/bancada/${next}`)}
        ariaLabel="Secções da Bancada"
        size="sm"
        scrollable
        className="w-full"
        options={TABS.map((t) => ({ value: t.value, label: t.label, icon: t.icon }))}
      />

      {tab === 'caderno' && <NotebookPanel />}
      {tab === 'glossario' && <GlossaryPanel />}
      {tab === 'falacias' && <FallaciesPanel />}
      {tab === 'periodos' && <PeriodsPanel />}
      {tab === 'decisoes' && <DecisionsPanel />}
    </div>
  );
}

// ─── CADERNO EXEGÉTICO ────────────────────────────────────────────────────────
function NotebookPanel() {
  const { snapshot } = useProgress();
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [refId, setRefId] = useState('');
  const [bodyPt, setBodyPt] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const entries = useMemo(() => {
    const q = normalizeGreekAnswer(query);
    return Object.values(snapshot.notebookEntries)
      .filter((n) => !q || normalizeGreekAnswer(`${n.title} ${n.bodyPt} ${n.refId ?? ''} ${n.tags.join(' ')}`).includes(q))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [snapshot.notebookEntries, query]);

  const resetForm = () => {
    setCreating(false);
    setEditingId(null);
    setTitle('');
    setRefId('');
    setBodyPt('');
    setTagsText('');
  };

  const startEdit = (n: NotebookEntry) => {
    setCreating(false);
    setEditingId(n.entryId);
    setTitle(n.title);
    setRefId(n.refId ?? '');
    setBodyPt(n.bodyPt);
    setTagsText(n.tags.join(', '));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async () => {
    if (!title.trim() || !bodyPt.trim()) return;
    const entryId = editingId ?? `note-${Date.now().toString(36)}`;
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    await academyRepository.saveNotebookEntry({
      entryId,
      title: title.trim(),
      bodyPt: bodyPt.trim(),
      tags: tags.length ? tags : ['bancada'],
      ...(refId.trim() ? { refId: refId.trim().toUpperCase() } : {}),
    });
    resetForm();
    setStatus('Nota guardada localmente e incluída no Backup v2.');
  };

  const remove = async (n: NotebookEntry) => {
    if (!window.confirm(`Eliminar a nota «${n.title}»?`)) return;
    await academyRepository.deleteNotebookEntry(n.entryId);
    if (editingId === n.entryId) resetForm();
    setStatus('Nota eliminada.');
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-52">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Procurar no Caderno (texto, referência, etiqueta)…"
              aria-label="Procurar notas"
              className="w-full min-h-11 rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg"
            />
          </div>
          <PrimaryButton className="min-h-11 text-xs" onClick={() => { resetForm(); setCreating(true); }}>
            <Plus className="h-4 w-4" /> Nova nota
          </PrimaryButton>
        </div>
        {status && <p role="status" className="text-xs font-semibold text-success dark:text-emerald-300">{status}</p>}
      </Card>

      {(creating || editingId) && (
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-fg">{editingId ? 'Editar nota' : 'Nova nota da Bancada'}</h2>
          <div className="grid gap-2.5 sm:grid-cols-[1fr_190px]">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título (ex.: Jo 1:1 — sujeito e predicativo)" aria-label="Título da nota" className="min-h-11 rounded-xl border border-line bg-card px-3.5 text-sm text-fg" />
            <input value={refId} onChange={(e) => setRefId(e.target.value)} placeholder="Ref. (ex.: JHN.1.1)" aria-label="Referência bíblica" className="min-h-11 rounded-xl border border-line bg-card px-3.5 text-sm font-mono text-fg" />
          </div>
          <textarea value={bodyPt} onChange={(e) => setBodyPt(e.target.value)} rows={5} placeholder="Observação gramatical, mapa de cláusulas, decisão de tradução, pergunta para rever…" aria-label="Conteúdo da nota" className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg" />
          <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Etiquetas separadas por vírgula (ex.: GR101, sintaxe, artigo)" aria-label="Etiquetas" className="w-full min-h-11 rounded-xl border border-line bg-card px-3.5 text-sm text-fg" />
          <div className="flex flex-wrap gap-2">
            <PrimaryButton className="min-h-10 text-xs" disabled={!title.trim() || !bodyPt.trim()} onClick={() => void save()}><Save className="h-4 w-4" /> Guardar nota</PrimaryButton>
            <SecondaryButton className="min-h-10 text-xs" onClick={resetForm}>Cancelar</SecondaryButton>
          </div>
        </Card>
      )}

      {entries.length === 0 ? (
        <Callout title={query ? 'Nenhuma nota corresponde à pesquisa' : 'O seu Caderno começa aqui'} icon={NotebookPen}>
          Guarde sínteses de lições da Academia, observações da Leitura Contínua, termos anti-falácias e decisões GR602/GR604. Tudo fica no IndexedDB e viaja no Backup v2.
        </Callout>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {entries.map((n) => {
            const refParts = n.refId?.split('.');
            const refBook = refParts ? getBookByCode(refParts[0] ?? '') : undefined;
            return (
              <Card key={n.entryId} className="p-4 sm:p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-fg">{n.title}</h3>
                    <p className="text-[10px] font-mono text-muted mt-0.5">
                      {n.refId ?? 'sem ref.'}{n.lessonId ? ` · ${n.lessonId}` : ''} · {new Date(n.updatedAt).toLocaleString('pt-PT')}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button type="button" onClick={() => startEdit(n)} className="min-h-9 px-2.5 rounded-lg border border-line text-[11px] font-semibold text-fg hover:bg-elevated">Editar</button>
                    <button type="button" onClick={() => void remove(n)} aria-label={`Eliminar ${n.title}`} className="h-9 w-9 rounded-lg border border-line text-danger inline-flex items-center justify-center hover:bg-danger-soft"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="text-sm text-fg/90 whitespace-pre-line leading-relaxed">{n.bodyPt}</p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {n.tags.map((t) => <Pill key={t} tone="neutral">{t}</Pill>)}
                  {refBook && refParts?.[1] && (
                    <Link to={`/leitura?livro=${refBook.order}&cap=${refParts[1]}`} className="min-h-8 inline-flex items-center gap-1 text-[11px] font-semibold text-burgundy dark:text-gold hover:underline ml-auto">
                      Abrir na Leitura <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── GLOSSÁRIO TÉCNICO EN→PT ──────────────────────────────────────────────────
const DOMAINS: Array<'Todos' | GlossaryDomain> = ['Todos', 'Fonética', 'Morfologia', 'Sintaxe', 'Semântica', 'Aspeto', 'Discurso', 'Crítica textual', 'Tradução'];

function GlossaryPanel() {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<'Todos' | GlossaryDomain>('Todos');
  const [savedId, setSavedId] = useState<string | null>(null);

  const list = useMemo(() => {
    const q = normalizeGreekAnswer(query);
    return GLOSSARY_TERMS.filter((t) => {
      if (domain !== 'Todos' && t.domain !== domain) return false;
      if (!q) return true;
      return normalizeGreekAnswer(`${t.en} ${t.pt} ${t.aliases.join(' ')} ${t.definitionPt}`).includes(q);
    });
  }, [query, domain]);

  const clipTerm = async (t: (typeof GLOSSARY_TERMS)[number]) => {
    await academyRepository.saveNotebookEntry({
      entryId: `gloss-${t.id}`,
      title: `Termo · ${t.en} → ${t.pt}`,
      bodyPt: `${t.definitionPt}${t.pitfallPt ? `\n\nAtenção: ${t.pitfallPt}` : ''}`,
      tags: ['glossário', t.domain],
    });
    setSavedId(t.id);
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: rough breathing, genitive absolute, Aktionsart, markedness, transfer…"
            aria-label="Procurar termo técnico"
            className="w-full min-h-11 rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={domain === d}
              onClick={() => setDomain(d)}
              className={`min-h-8 rounded-full border px-2.5 text-[11px] font-semibold ${domain === d ? 'border-burgundy bg-burgundy text-parchment dark:border-gold dark:bg-gold dark:text-navy' : 'border-line text-muted hover:text-fg'}`}
            >
              {d}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">{list.length} de {GLOSSARY_TERMS.length} termos · para ler Wallace, Silva, Campbell, Runge, Nida &amp; Taber e trabalhar em português sem calque apressado.</p>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {list.map((t) => (
          <Card key={t.id} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold text-muted uppercase tracking-wider">{t.en}</p>
                <h3 className="font-display text-lg font-bold text-fg">{t.pt}</h3>
              </div>
              <Pill tone="gold">{t.domain}</Pill>
            </div>
            {t.aliases.length > 0 && <p className="text-[11px] font-mono text-muted">Também: {t.aliases.join(' · ')}</p>}
            <p className="text-xs text-fg/90 leading-relaxed">{t.definitionPt}</p>
            {t.pitfallPt && <p className="text-[11px] text-burgundy dark:text-gold leading-relaxed"><strong>Cuidado:</strong> {t.pitfallPt}</p>}
            <button type="button" onClick={() => void clipTerm(t)} className="min-h-8 inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-fg">
              {savedId === t.id ? <><Check className="h-3.5 w-3.5 text-success" /> Guardado no Caderno</> : <><Plus className="h-3.5 w-3.5" /> Guardar no Caderno</>}
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── GUIA ANTI-FALÁCIAS ───────────────────────────────────────────────────────
function FallaciesPanel() {
  const [savedId, setSavedId] = useState<string | null>(null);
  const save = async (f: (typeof FALLACY_GUIDE)[number]) => {
    await academyRepository.saveNotebookEntry({
      entryId: `fallacy-${f.id}`,
      title: `Anti-Falácia · ${f.title}`,
      bodyPt: `Alegação: ${f.claim}\nDiagnóstico: ${f.diagnosis}\nMétodo: ${f.method}\nExemplo: ${f.greekExample}`,
      tags: ['anti-falácias', 'GR501'],
    });
    setSavedId(f.id);
  };

  return (
    <div className="space-y-4">
      <Callout title="Princípio regulador" icon={AlertOctagon}>
        Nenhuma conclusão doutrinal séria deve depender de uma palavra isolada, de etimologia imaginada ou de uma regra gramatical sem condições. Cada cartão separa <strong>alegação → diagnóstico → método verificável</strong>.
      </Callout>
      <div className="grid gap-3 lg:grid-cols-2">
        {FALLACY_GUIDE.map((f, i) => (
          <Card key={f.id} className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-fg leading-snug">{i + 1}. {f.title}</h2>
              <Pill tone="burgundy">{f.reference.split('·')[0]}</Pill>
            </div>
            <div className="space-y-2 text-xs leading-relaxed">
              <p className="rounded-lg border border-danger/30 bg-danger-soft/40 px-3 py-2 text-fg"><strong>Alegação típica:</strong> {f.claim}</p>
              <p className="text-fg/90"><strong>Diagnóstico:</strong> <GreekRichText text={f.diagnosis} /></p>
              <p className="text-fg/90"><strong>Método:</strong> <GreekRichText text={f.method} /></p>
              <p className="rounded-lg bg-card-alt/35 px-3 py-2 text-muted"><strong className="text-fg">Exemplo:</strong> <GreekRichText text={f.greekExample} /></p>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[10px] text-muted">{f.reference}</span>
              <button type="button" onClick={() => void save(f)} className="min-h-8 inline-flex items-center gap-1 text-[11px] font-semibold text-burgundy dark:text-gold hover:underline">
                {savedId === f.id ? <><Check className="h-3.5 w-3.5" /> No Caderno</> : <><Plus className="h-3.5 w-3.5" /> Guardar no Caderno</>}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── PERÍODOS LONGOS ──────────────────────────────────────────────────────────
function PeriodCard({ sk }: { sk: PeriodSkeleton }) {
  const book = getBookByCode(sk.bookCode)!;
  const [verses, setVerses] = useState<NtVerse[] | null>(null);
  const [showGreek, setShowGreek] = useState(false);

  useEffect(() => {
    if (!showGreek || verses) return;
    let alive = true;
    void getNativeChapter(book.order, sk.chapter).then((rows) => {
      if (alive) setVerses(rows.filter((v) => v.verse >= sk.fromVerse && v.verse <= sk.toVerse));
    });
    return () => { alive = false; };
  }, [book.order, sk.chapter, sk.fromVerse, sk.toVerse, showGreek, verses]);

  return (
    <Card className="p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-fg">{sk.title}</h2>
          <p className="text-xs text-fg/85 mt-1 leading-relaxed"><GreekRichText text={sk.mainLinePt} /></p>
        </div>
        <Link to={`/leitura?livro=${book.order}&cap=${sk.chapter}`} className="min-h-9 inline-flex items-center gap-1 rounded-lg border border-line px-3 text-xs font-semibold text-burgundy dark:text-gold hover:border-burgundy/40">
          Ler capítulo <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ol className="space-y-2">
        {sk.clauses.map((c, i) => (
          <li key={i} className="rounded-xl border border-line/80 p-3 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span lang="grc" className="font-greek text-base font-bold text-burgundy dark:text-gold">{c.cue}</span>
              <Pill tone="neutral">{c.ref} · {c.role}</Pill>
            </div>
            <p className="text-xs text-muted leading-relaxed"><GreekRichText text={c.notePt} /></p>
          </li>
        ))}
      </ol>

      <Callout title="Vigilância na tradução (GR604)" tone="info">{sk.translationWatchPt}</Callout>

      <SecondaryButton className="min-h-9 text-xs" onClick={() => setShowGreek((v) => !v)}>
        <BookOpen className="h-4 w-4" /> {showGreek ? 'Ocultar texto grego do período' : 'Mostrar texto grego & Almeida do período'}
      </SecondaryButton>
      {showGreek && (
        <div className="space-y-2.5 pt-1">
          {!verses && <p className="text-xs text-muted">A carregar versículos…</p>}
          {verses?.map((v) => (
            <div key={v.id} className="rounded-xl border border-gold/30 bg-card-alt/20 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-muted">{v.refLabel}</span>
                <SpeakGreekButton text={v.greekText} label="Ouvir" />
              </div>
              <p lang="grc" className="font-greek text-lg text-fg leading-relaxed">{v.greekText}</p>
              <p className="text-xs text-muted leading-relaxed">{v.almeidaPt}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function PeriodsPanel() {
  return (
    <div className="space-y-4">
      <Callout title="Como usar os esqueletos de período" icon={GitBranch}>
        Leia primeiro o período em voz alta na <Link to="/leitura" className="font-bold underline">Leitura Contínua</Link>, marque o verbo nuclear e só depois confira aqui como cláusulas subordinadas, relativas e particípios se penduram no eixo principal.
      </Callout>
      {PERIOD_SKELETONS.map((sk) => <PeriodCard key={sk.id} sk={sk} />)}
    </div>
  );
}

// ─── REGISTO DE DECISÕES GR602 / GR604 ────────────────────────────────────────
function DecisionCard({ tc, existing }: { tc: TranslationDecisionCase; existing?: NotebookEntry }) {
  const [verse, setVerse] = useState<NtVerse | null>(null);
  const [choice, setChoice] = useState('');
  const [rationale, setRationale] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let alive = true;
    void getNativeVerseById(tc.verseId).then((v) => { if (alive) setVerse(v); });
    return () => { alive = false; };
  }, [tc.verseId]);

  const persist = async () => {
    const opt = tc.options.find((o) => o.id === choice);
    if (!opt || !rationale.trim()) return;
    await academyRepository.saveNotebookEntry({
      entryId: `decision-${tc.id}`,
      refId: tc.verseId,
      title: `Decisão · ${tc.title}`,
      bodyPt: `Opção: ${opt.label}\nJustificação própria: ${rationale.trim()}\nTrade-off reconhecido: ${opt.tradeoffPt}`,
      tags: ['decisão', tc.domain.startsWith('GR602') ? 'GR602' : 'GR604'],
    });
    setSaved(true);
  };

  return (
    <Card className="p-5 space-y-3" id={tc.id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-fg">{tc.title}</h2>
        <div className="flex gap-1.5">
          <Pill tone={tc.domain.startsWith('GR602') ? 'burgundy' : 'gold'}>{tc.domain}</Pill>
          {(saved || existing) && <Pill tone="success"><Check className="h-3 w-3" /> Registado</Pill>}
        </div>
      </div>

      {verse && (
        <div className="rounded-xl border border-gold/35 bg-parchment-card/50 dark:bg-navy/50 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-muted">SBLGNT · {verse.refLabel}</span>
            <SpeakGreekButton text={verse.greekText} label="Ouvir" />
          </div>
          <p lang="grc" className="font-greek text-xl font-bold text-fg leading-relaxed">{verse.greekText}</p>
          <p className="text-xs text-muted"><strong>Literal:</strong> {verse.literalPt}</p>
          <p className="text-xs text-muted"><strong>Almeida:</strong> {verse.almeidaPt}</p>
        </div>
      )}

      <p className="text-sm text-fg/90 leading-relaxed"><GreekRichText text={tc.issuePt} /></p>
      <p className="text-xs text-muted leading-relaxed"><strong className="text-fg">Método:</strong> <GreekRichText text={tc.methodPt} /></p>

      <div className="grid gap-2">
        {tc.options.map((o) => {
          const active = choice === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              onClick={() => { setChoice(o.id); setSaved(false); }}
              className={`rounded-xl border p-3 text-left space-y-1 transition-colors ${active ? 'border-burgundy bg-burgundy/[0.07] dark:border-gold dark:bg-gold/10' : 'border-line hover:border-burgundy/35'}`}
            >
              <p className="text-sm font-bold text-fg">{o.label}</p>
              <p className="text-xs text-fg/85">{o.rationalePt}</p>
              <p className="text-[11px] text-muted"><strong>Custo / trade-off:</strong> {o.tradeoffPt}</p>
            </button>
          );
        })}
      </div>

      {choice && (
        <div className="space-y-2 pt-1">
          <label className="block text-xs font-semibold text-fg">A sua justificação (em que evidência textual, gramatical ou de discurso se apoia?)</label>
          <textarea
            value={rationale}
            onChange={(e) => { setRationale(e.target.value); setSaved(false); }}
            rows={3}
            placeholder="Escreva com palavras suas o porquê da opção e o que ficou para nota de rodapé…"
            className="w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-fg"
          />
          <div className="flex flex-wrap items-center gap-2">
            <PrimaryButton className="min-h-10 text-xs" disabled={!rationale.trim()} onClick={() => void persist()}>
              <Save className="h-4 w-4" /> Registar decisão no Caderno
            </PrimaryButton>
            {existing && !saved && <span className="text-[11px] text-muted">Já existe registo anterior no Caderno; guardar atualiza-o.</span>}
          </div>
        </div>
      )}
    </Card>
  );
}

function DecisionsPanel() {
  const { snapshot } = useProgress();
  return (
    <div className="space-y-4">
      <Callout title="Fundações GR602 & GR604 desde já" icon={FileSignature}>
        Cinco casos reais com texto SBLGNT, tradução literal e Almeida lado a lado. Escolha uma opção, reconheça o seu trade-off e escreva a justificação: o registo fica no Caderno e no Backup v2. Sínteses originais; nenhum aparato comercial é copiado.
      </Callout>
      {TRANSLATION_CASES.map((tc) => (
        <DecisionCard key={tc.id} tc={tc} existing={snapshot.notebookEntries[`decision-${tc.id}`]} />
      ))}
    </div>
  );
}
