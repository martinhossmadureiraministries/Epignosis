import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronRight, Volume2 } from 'lucide-react';
import {
  COURSE_MODULES,
  GREEK_ALPHABET,
  GREEK_DIPHTHONGS,
  NOMINAL_PARADIGM_CELLS,
  VERBAL_PARADIGM_CELLS,
  type GreekLetterInfo,
  type ParadigmCell,
  type VerbalParadigmCell,
} from '../data/courseData';
import { speakGreek } from '../lib/greekAudio';
import type { PronunciationSystem } from '../lib/greekPhonetics';
import { InternalLink } from '../lib/router';
import type { LessonProgressRecord } from '../db/koineDb';

interface CourseViewProps {
  initialModuleId?: string;
  completedLessons: Record<string, LessonProgressRecord>;
  onCompleteLesson: (lessonId: string, moduleId: string, quizScore: number) => Promise<void>;
}

export const CourseView: React.FC<CourseViewProps> = ({
  initialModuleId,
  completedLessons,
  onCompleteLesson,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>(() => {
    if (initialModuleId && COURSE_MODULES.some((m) => m.id === initialModuleId)) {
      return initialModuleId;
    }
    return COURSE_MODULES[0].id;
  });
  const activeModule = useMemo(
    () => COURSE_MODULES.find((m) => m.id === selectedModuleId) ?? COURSE_MODULES[0],
    [selectedModuleId]
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () => activeModule.lessons[0]?.id ?? COURSE_MODULES[0].lessons[0].id
  );
  const activeLesson = useMemo(() => {
    return (
      activeModule.lessons.find((l) => l.id === selectedLessonId) ?? activeModule.lessons[0]
    );
  }, [activeModule, selectedLessonId]);

  useEffect(() => {
    if (initialModuleId && COURSE_MODULES.some((m) => m.id === initialModuleId)) {
      setSelectedModuleId(initialModuleId);
      const mod = COURSE_MODULES.find((m) => m.id === initialModuleId);
      if (mod?.lessons[0]) {
        setSelectedLessonId(mod.lessons[0].id);
      }
    }
  }, [initialModuleId]);

  const [pronunciation, setPronunciation] = useState<PronunciationSystem>('erasmian');
  const [selectedLetter, setSelectedLetter] = useState<GreekLetterInfo>(GREEK_ALPHABET[0]);
  const [selectedNominalCell, setSelectedNominalCell] = useState<ParadigmCell>(
    NOMINAL_PARADIGM_CELLS[0]
  );
  const [selectedVerbalTense, setSelectedVerbalTense] = useState<VerbalParadigmCell['tense']>('Aoristo 1º');
  const [selectedVerbalCell, setSelectedVerbalCell] = useState<VerbalParadigmCell>(
    VERBAL_PARADIGM_CELLS.find((c) => c.id === 'aai-1s') ?? VERBAL_PARADIGM_CELLS[0]
  );
  const [nominalGenderTab, setNominalGenderTab] = useState<'Masculino' | 'Feminino' | 'Neutro'>('Masculino');

  // Quiz state keyed by lesson
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const handleSelectModule = (modId: string) => {
    setSelectedModuleId(modId);
    const mod = COURSE_MODULES.find((m) => m.id === modId);
    if (mod && mod.lessons[0]) {
      setSelectedLessonId(mod.lessons[0].id);
    }
  };

  const handleSubmitQuiz = async () => {
    const questions = activeLesson.quiz;
    let correct = 0;
    for (const q of questions) {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    }
    const scorePct = Math.round((correct / questions.length) * 100);
    setQuizSubmitted((prev) => ({ ...prev, [activeLesson.id]: true }));
    await onCompleteLesson(activeLesson.id, activeModule.id, scorePct);
  };

  const filteredNominalCells = useMemo(
    () => NOMINAL_PARADIGM_CELLS.filter((c) => c.gender === nominalGenderTab),
    [nominalGenderTab]
  );

  const filteredVerbalCells = useMemo(
    () => VERBAL_PARADIGM_CELLS.filter((c) => c.tense === selectedVerbalTense),
    [selectedVerbalTense]
  );

  return (
    <div className="space-y-8">
      {/* Module Selector Tabs */}
      <section aria-label="Módulos do Curso">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-[#E5E0D8] dark:border-slate-800 pb-5">
          <div>
            <p className="text-xs font-medium text-[#B45309] dark:text-amber-400">
              Currículo Teológico Progressivo
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1C1917] dark:text-white mt-1">
              Curso Completo de Grego Koiné
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setPronunciation('erasmian')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                pronunciation === 'erasmian'
                  ? 'bg-[#1D4E89] text-white'
                  : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917] dark:hover:text-white'
              }`}
            >
              Pronúncia Erasmiana
            </button>
            <button
              type="button"
              onClick={() => setPronunciation('koine')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                pronunciation === 'koine'
                  ? 'bg-[#1D4E89] text-white'
                  : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917] dark:hover:text-white'
              }`}
            >
              Koiné Reconstruída
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COURSE_MODULES.map((mod) => {
            const doneCount = mod.lessons.filter((l) => completedLessons[l.id]?.completed).length;
            const isActive = mod.id === activeModule.id;
            return (
              <InternalLink
                key={mod.id}
                href={`/curso/${mod.id}`}
                onClick={() => handleSelectModule(mod.id)}
                className={`block text-left rounded-xl border p-4 transition-colors ${
                  isActive
                    ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-500'
                    : 'border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#C7BEB0] dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] dark:text-slate-400">
                  <span>Módulo {mod.number}</span>
                  <span className="font-mono tabular-nums">
                    {doneCount}/{mod.lessons.length} lições
                  </span>
                </div>
                <p className="mt-1.5 font-display text-xl font-bold text-[#1C1917] dark:text-white">
                  {mod.title}
                </p>
                <p className="mt-1 text-xs text-[#57534E] dark:text-slate-400 line-clamp-2">
                  {mod.description}
                </p>
              </InternalLink>
            );
          })}
        </div>
      </section>

      {/* Main Two-Column Lesson Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lesson Sidebar */}
        <aside className="lg:col-span-4 rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="pb-3 border-b border-[#E5E0D8] dark:border-slate-800">
            <p className="text-xs text-[#57534E] dark:text-slate-400">{activeModule.subtitle}</p>
            <h2 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mt-0.5">
              {activeModule.title}
            </h2>
          </div>

          <div className="mt-3 space-y-2" role="list">
            {activeModule.lessons.map((lesson) => {
              const isSelected = lesson.id === activeLesson.id;
              const progress = completedLessons[lesson.id];
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left rounded-lg border p-3 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-500'
                      : 'border-transparent hover:bg-[#FAF8F4] dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-slate-400">
                      <span className="font-mono font-semibold text-[#1D4E89] dark:text-blue-400">
                        Lição {lesson.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{lesson.durationMin} min</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#1C1917] dark:text-slate-100">
                      {lesson.title}
                    </p>
                  </div>
                  {progress?.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-1" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[#A8A29E] shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Lesson Content + Interactive Sandbox */}
        <div className="lg:col-span-8 space-y-6">
          <article className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-slate-400">
                  <span>Lição {activeLesson.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.durationMin} minutos de estudo</span>
                  {completedLessons[activeLesson.id]?.completed && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Concluída ({completedLessons[activeLesson.id].quizScore}%)
                      </span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#1C1917] dark:text-white mt-1">
                  {activeLesson.title}
                </h2>
              </div>
              <BookOpen className="h-5 w-5 text-[#1D4E89] dark:text-blue-400 shrink-0" />
            </div>

            <p className="mt-4 text-sm md:text-base leading-relaxed text-[#44403C] dark:text-slate-300 max-w-3xl">
              {activeLesson.summary}
            </p>

            {/* Concise Teaching Points */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeLesson.keyPoints.map((kp) => (
                <div
                  key={kp.title}
                  className="rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#1C1917] dark:text-white">{kp.title}</h3>
                    <button
                      type="button"
                      onClick={() => speakGreek(kp.greekExample.split('·')[0], pronunciation)}
                      aria-label={`Ouvir exemplo ${kp.greekExample}`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D8] dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-[#1D4E89] dark:text-blue-400 hover:bg-[#EEF4FB] dark:hover:bg-slate-800 shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Ouvir
                    </button>
                  </div>
                  <p className="mt-2 font-greek text-lg font-bold text-[#1D4E89] dark:text-blue-300">
                    {kp.greekExample}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-slate-400">
                    {kp.detail}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* Interactive Lesson Lab Area */}
          {activeLesson.interactiveType === 'alphabet' && (
            <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    Laboratório Fonético do Alfabeto
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                    Clique em qualquer letra para ouvir a pronúncia{' '}
                    {pronunciation === 'erasmian' ? 'Erasmiana' : 'Koiné Reconstruída'} e inspecionar os detalhes.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {GREEK_ALPHABET.map((letter) => {
                  const isCurrent = selectedLetter.name === letter.name;
                  return (
                    <button
                      key={letter.name}
                      type="button"
                      onClick={() => {
                        setSelectedLetter(letter);
                        speakGreek(letter.exampleGreek, pronunciation);
                      }}
                      className={`min-h-[56px] rounded-lg border p-2 text-center transition-colors ${
                        isCurrent
                          ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/40 dark:border-blue-400'
                          : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 hover:border-[#1D4E89]'
                      }`}
                    >
                      <div className="font-greek text-xl font-bold text-[#1C1917] dark:text-white">
                        {letter.upper} {letter.lower}
                        {letter.finalForm ? ` ${letter.finalForm}` : ''}
                      </div>
                      <div className="text-[11px] text-[#57534E] dark:text-slate-400 truncate">
                        {letter.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-greek text-3xl font-bold text-[#1D4E89] dark:text-blue-300">
                      {selectedLetter.upper} {selectedLetter.lower}
                      {selectedLetter.finalForm ? ` / ${selectedLetter.finalForm}` : ''}
                    </span>
                    <span className="text-base font-bold text-[#1C1917] dark:text-white">
                      {selectedLetter.name}
                    </span>
                    <span className="font-mono text-xs text-[#57534E] dark:text-slate-400">
                      Translit.: {selectedLetter.translit}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#44403C] dark:text-slate-300">
                    <strong>{pronunciation === 'erasmian' ? 'Erasmiana:' : 'Koiné:'}</strong>{' '}
                    {pronunciation === 'erasmian'
                      ? selectedLetter.erasmianSound
                      : selectedLetter.koineSound}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-slate-400">
                    Exemplo bíblico:{' '}
                    <span className="font-greek text-sm font-semibold text-[#1C1917] dark:text-white">
                      {selectedLetter.exampleGreek}
                    </span>{' '}
                    ({selectedLetter.exampleGloss})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => speakGreek(selectedLetter.exampleGreek, pronunciation)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D4E89] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163C6A] transition-colors shrink-0"
                >
                  <Volume2 className="h-4 w-4" />
                  Ouvir {selectedLetter.exampleGreek}
                </button>
              </div>
            </section>
          )}

          {activeLesson.interactiveType === 'diphthongs' && (
            <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mb-1">
                Comparador Interativo de Ditongos (Erasmiana vs. Koiné)
              </h3>
              <p className="text-xs text-[#57534E] dark:text-slate-400 mb-4">
                Toque nos botões de áudio para comparar a transição histórica do sistema Erasmiano para a Koiné do século I.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {GREEK_DIPHTHONGS.map((d) => (
                  <div
                    key={d.pair}
                    className="rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-greek text-2xl font-bold text-[#1D4E89] dark:text-blue-300">
                        {d.pair}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakGreek(d.example, 'erasmian')}
                          className="rounded border border-[#D8D1C5] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-[#1C1917] dark:text-slate-200 hover:bg-[#EEF4FB] dark:hover:bg-slate-800"
                        >
                          Erasmiana
                        </button>
                        <button
                          type="button"
                          onClick={() => speakGreek(d.example, 'koine')}
                          className="rounded border border-[#D8D1C5] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-[#1D4E89] dark:text-blue-300 hover:bg-[#EEF4FB] dark:hover:bg-slate-800"
                        >
                          Koiné
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-[#44403C] dark:text-slate-300 space-y-0.5">
                      <p>
                        Erasmiana: <strong>{d.erasmian}</strong> · Koiné: <strong>{d.koine}</strong>
                      </p>
                      <p>
                        Exemplo:{' '}
                        <span className="font-greek text-sm font-semibold">{d.example}</span> ({d.gloss})
                      </p>
                      <p className="text-[#57534E] dark:text-slate-400 pt-1">{d.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeLesson.interactiveType === 'nominal_table' && (
            <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    Tabela Interativa de Declinações
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                    Clique em qualquer terminação da tabela para ver a regra morfológica e exemplo do Novo Testamento.
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 p-1">
                  {(['Masculino', 'Feminino', 'Neutro'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setNominalGenderTab(g);
                        const first = NOMINAL_PARADIGM_CELLS.find((c) => c.gender === g);
                        if (first) setSelectedNominalCell(first);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        nominalGenderTab === g
                          ? 'bg-[#1D4E89] text-white'
                          : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E0D8] dark:border-slate-800 text-xs text-[#57534E] dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Caso</th>
                      <th className="py-2 px-3 font-semibold">Número</th>
                      <th className="py-2 px-3 font-semibold">Artigo</th>
                      <th className="py-2 px-3 font-semibold">Terminação</th>
                      <th className="py-2 pl-3 font-semibold">Paradigma</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNominalCells.map((cell) => {
                      const isSel = selectedNominalCell.id === cell.id;
                      return (
                        <tr
                          key={cell.id}
                          className="border-b border-[#E5E0D8]/60 dark:border-slate-800/60"
                        >
                          <td className="py-2 pr-3 text-sm font-medium text-[#1C1917] dark:text-slate-200">
                            {cell.caseName}
                          </td>
                          <td className="py-2 px-3 text-xs text-[#57534E] dark:text-slate-400">
                            {cell.number}
                          </td>
                          <td className="py-2 px-3 font-greek text-base text-[#57534E] dark:text-slate-300">
                            {cell.article}
                          </td>
                          <td className="py-2 px-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedNominalCell(cell);
                                speakGreek(cell.exampleForm, pronunciation);
                              }}
                              className={`font-greek text-base font-bold px-3 py-1.5 rounded-md border transition-colors ${
                                isSel
                                  ? 'border-[#1D4E89] bg-[#1D4E89] text-white'
                                  : 'border-[#D8D1C5] dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-800 text-[#1D4E89] dark:text-blue-300 hover:border-[#1D4E89]'
                              }`}
                            >
                              {cell.ending}
                            </button>
                          </td>
                          <td className="py-2 pl-3 font-greek text-base text-[#1C1917] dark:text-white">
                            {cell.exampleForm}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div
                data-testid="nominal-rule-inspector"
                className="mt-5 rounded-lg border border-[#1D4E89]/30 bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-800 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#1D4E89] dark:text-blue-300">
                    {selectedNominalCell.ruleTitle}
                  </h4>
                  <span className="font-mono text-xs text-[#57534E] dark:text-slate-400">
                    {selectedNominalCell.article} {selectedNominalCell.exampleForm} ({selectedNominalCell.ending})
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#1C1917] dark:text-slate-200 leading-relaxed">
                  {selectedNominalCell.ruleExplanation}
                </p>
                <div className="mt-3 pt-3 border-t border-[#1D4E89]/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-greek text-base text-[#1C1917] dark:text-white">
                    “{selectedNominalCell.ntExample}”{' '}
                    <span className="font-sans text-xs text-[#57534E] dark:text-slate-400">
                      ({selectedNominalCell.ntRef})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => speakGreek(selectedNominalCell.ntExample, pronunciation)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Ouvir exemplo
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeLesson.interactiveType === 'verbal_table' && (
            <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
                    Explorador de Paradigmas Verbais (λύω)
                  </h3>
                  <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
                    Alterne o tempo verbal e clique em qualquer forma flexionada para dissecar aumento, reduplicação e desinência.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950 p-1">
                  {(['Presente', 'Imperfeito', 'Aoristo 1º', 'Perfeito'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setSelectedVerbalTense(t);
                        const first = VERBAL_PARADIGM_CELLS.find((c) => c.tense === t);
                        if (first) setSelectedVerbalCell(first);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        selectedVerbalTense === t
                          ? 'bg-[#1D4E89] text-white'
                          : 'text-[#57534E] dark:text-slate-300 hover:text-[#1C1917]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredVerbalCells.map((cell) => {
                  const isSel = selectedVerbalCell.id === cell.id;
                  return (
                    <button
                      key={cell.id}
                      type="button"
                      onClick={() => {
                        setSelectedVerbalCell(cell);
                        speakGreek(cell.form.replace(/\(ν\)/g, 'ν'), pronunciation);
                      }}
                      className={`rounded-lg border p-3.5 text-left transition-colors ${
                        isSel
                          ? 'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/40 dark:border-blue-400'
                          : 'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 hover:border-[#1D4E89]'
                      }`}
                    >
                      <div className="text-xs text-[#57534E] dark:text-slate-400">{cell.person}</div>
                      <div className="font-greek text-xl font-bold text-[#1C1917] dark:text-white mt-1">
                        {cell.form}
                      </div>
                      <div className="text-xs text-[#1D4E89] dark:text-blue-300 mt-1">
                        {cell.translation}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-lg border border-[#1D4E89]/30 bg-[#EEF4FB] dark:bg-blue-950/30 dark:border-blue-800 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-greek text-xl font-bold text-[#1D4E89] dark:text-blue-300">
                    {selectedVerbalCell.form}
                  </span>
                  <span className="font-mono text-xs text-[#44403C] dark:text-slate-300">
                    Morfemas: {selectedVerbalCell.morphemeBreakdown}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#1C1917] dark:text-slate-200 leading-relaxed">
                  {selectedVerbalCell.rule}
                </p>
              </div>
            </section>
          )}

          {activeLesson.interactiveType === 'syntax_lab' && activeLesson.syntaxCases && (
            <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white mb-4">
                Estudos de Caso Exegéticos no Novo Testamento
              </h3>
              <div className="space-y-4">
                {activeLesson.syntaxCases.map((sc) => (
                  <div
                    key={sc.ref + sc.category}
                    className="rounded-lg border border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B45309] dark:text-amber-400 font-semibold">
                      <span>{sc.category}</span>
                      <span className="font-mono">{sc.ref}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <p className="font-greek text-xl font-bold text-[#1C1917] dark:text-white">
                        {sc.greek}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakGreek(sc.greek, pronunciation)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:underline"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Ouvir
                      </button>
                    </div>
                    <p className="mt-1 text-sm italic text-[#44403C] dark:text-slate-300">
                      “{sc.translation}”
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-slate-400">
                      {sc.exegeticalNote}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Lesson Verification Quiz */}
          <section className="rounded-xl border border-[#E5E0D8] dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-2xl font-bold text-[#1C1917] dark:text-white">
              Verificação de Fixação
            </h3>
            <p className="text-xs text-[#57534E] dark:text-slate-400 mt-0.5">
              Responda para registrar a conclusão da lição no seu banco de dados local.
            </p>

            <div className="mt-5 space-y-6">
              {activeLesson.quiz.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const submitted = quizSubmitted[activeLesson.id];
                return (
                  <div
                    key={q.id}
                    className="pb-5 border-b border-[#E5E0D8] dark:border-slate-800 last:border-b-0 last:pb-0"
                  >
                    <p className="text-sm font-semibold text-[#1C1917] dark:text-white">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const isCorrect = q.correctIndex === optIdx;
                        let style =
                          'border-[#E5E0D8] dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/60 text-[#1C1917] dark:text-slate-200 hover:border-[#1D4E89]';
                        if (submitted) {
                          if (isCorrect) {
                            style =
                              'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                          } else if (isPicked && !isCorrect) {
                            style =
                              'border-red-700 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                          }
                        } else if (isPicked) {
                          style =
                            'border-[#1D4E89] bg-[#EEF4FB] dark:bg-blue-950/40 text-[#1D4E89] dark:text-blue-200';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`text-left rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <p className="mt-2.5 text-xs text-[#44403C] dark:text-slate-300">
                        <strong>Comentário:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="rounded-lg bg-[#1D4E89] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163C6A] transition-colors"
              >
                Concluir Lição e Salvar Progresso
              </button>
              {completedLessons[activeLesson.id]?.completed && (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Lição registrada offline ({completedLessons[activeLesson.id].quizScore}%)
                </span>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
