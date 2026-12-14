import React, { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  BookMarked,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { ART_ASSETS } from '../data/gameWorld';
import {
  AcademyLevel,
  LIBRARY_LESSONS,
  LibraryLesson,
  LibraryPracticeExercise,
  getLessonsByLanguage,
} from '../data/libraryCurriculum';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { ExecutionResult, LanguageId } from '../engine/types';
import { executeJavaProgram } from '../engine/javaRunner';
import { executeJavaScriptClientFallback } from '../engine/jsRunner';
import { validateHtmlProgram } from '../engine/htmlValidator';
import { validateCssProgram } from '../engine/cssValidator';
import { ErrorCategoryCounts, JournalEntryDoc } from '../firebase';
import { LanguageEmblem } from './LanguageEmblems';
import { VisualExplainerPanel } from './VisualExplainers';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface LibraryViewProps {
  activeLanguage: LanguageId;
  initialLessonId?: string | null;
  completedLessons: string[];
  bookmarkedLessons: string[];
  recentLessons: string[];
  completedPracticeIds: string[];
  errorCategoryCounts: ErrorCategoryCounts;
  onChangeLanguage: (lang: LanguageId) => void;
  onOpenLesson: (lessonId: string) => void;
  onScrollToLibrary?: () => void;
  onToggleBookmark: (lessonId: string) => void;
  onMarkLessonComplete: (lesson: LibraryLesson) => void;
  onRecordPracticePass: (exercise: LibraryPracticeExercise, lesson: LibraryLesson) => void;
  onSaveExampleToJournal: (
    entry: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'>,
  ) => Promise<void> | void;
}

const LEVELS: AcademyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const LibraryView: React.FC<LibraryViewProps> = ({
  activeLanguage,
  initialLessonId = null,
  completedLessons,
  bookmarkedLessons,
  recentLessons,
  completedPracticeIds,
  errorCategoryCounts,
  onChangeLanguage,
  onOpenLesson,
  onScrollToLibrary,
  onToggleBookmark,
  onMarkLessonComplete,
  onRecordPracticePass,
  onSaveExampleToJournal,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(initialLessonId);
  const [filterLang, setFilterLang] = useState<'all' | LanguageId>('all');
  const [filterLevel, setFilterLevel] = useState<'all' | AcademyLevel>('all');
  const [quickShelfTab, setQuickShelfTab] = useState<'recommended' | 'recent' | 'bookmarked'>(
    'recommended',
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Lesson Practice & Quiz state
  const [activeTierIdx, setActiveTierIdx] = useState(0);
  const [practiceDrafts, setPracticeDrafts] = useState<Record<string, string>>({});
  const [practiceResult, setPracticeResult] = useState<ExecutionResult | null>(null);
  const [runningPractice, setRunningPractice] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [studyNote, setStudyNote] = useState('');
  const [journalNotice, setJournalNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
    }
  }, [initialLessonId]);

  const selectedLesson = useMemo(
    () => LIBRARY_LESSONS.find((l) => l.id === selectedLessonId) || null,
    [selectedLessonId],
  );

  useEffect(() => {
    setActiveTierIdx(0);
    setPracticeResult(null);
    setShowSolution(false);
    setQuizChoice(null);
    setStudyNote('');
    setJournalNotice(null);
  }, [selectedLessonId]);

  const openLessonDetail = (lesson: LibraryLesson) => {
    setSelectedLessonId(lesson.id);
    onOpenLesson(lesson.id);
    if (onScrollToLibrary) {
      onScrollToLibrary();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Weak topic recommendations sorted by highest accumulated error category
  const weakCategories = useMemo(() => {
    const entries = Object.entries(errorCategoryCounts) as [
      keyof ErrorCategoryCounts,
      number,
    ][];
    return entries.sort((a, b) => b[1] - a[1]);
  }, [errorCategoryCounts]);

  const recommendedLessons = useMemo(() => {
    const topWeak = weakCategories[0]?.[1] > 0 ? weakCategories[0][0] : null;
    const candidates = LIBRARY_LESSONS.filter((l) => !completedLessons.includes(l.id));
    if (topWeak) {
      const matchingWeak = candidates.filter((l) => l.weakTopicCategory === topWeak);
      if (matchingWeak.length > 0) return matchingWeak.slice(0, 3);
    }
    const langNext = candidates.filter((l) => l.language === activeLanguage);
    return (langNext.length > 0 ? langNext : candidates).slice(0, 3);
  }, [weakCategories, completedLessons, activeLanguage]);

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LIBRARY_LESSONS.filter((l) => {
      if (filterLang !== 'all' && l.language !== filterLang) return false;
      if (filterLevel !== 'all' && l.level !== filterLevel) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.moduleTitle.toLowerCase().includes(q) ||
        l.intro.toLowerCase().includes(q) ||
        LANGUAGE_ADAPTERS[l.language].name.toLowerCase().includes(q)
      );
    });
  }, [filterLang, filterLevel, searchQuery]);

  const recentLessonObjs = useMemo(
    () =>
      recentLessons
        .map((id) => LIBRARY_LESSONS.find((l) => l.id === id))
        .filter((x): x is LibraryLesson => Boolean(x)),
    [recentLessons],
  );

  const bookmarkedLessonObjs = useMemo(
    () =>
      bookmarkedLessons
        .map((id) => LIBRARY_LESSONS.find((l) => l.id === id))
        .filter((x): x is LibraryLesson => Boolean(x)),
    [bookmarkedLessons],
  );

  // ======================== LESSON DETAIL VIEW ========================
  if (selectedLesson) {
    const langCfg = LANGUAGE_ADAPTERS[selectedLesson.language];
    const isCompleted = completedLessons.includes(selectedLesson.id);
    const isBookmarked = bookmarkedLessons.includes(selectedLesson.id);
    const exercises = selectedLesson.practiceExercises;
    const currentExercise = exercises[activeTierIdx] || exercises[0];
    const practiceCode =
      practiceDrafts[currentExercise.id] ?? currentExercise.starterCode;
    const isHtmlOrCss =
      selectedLesson.language === 'html' || selectedLesson.language === 'css';

    const livePreviewHtml =
      selectedLesson.language === 'html'
        ? validateHtmlProgram(practiceCode, []).previewHtml || ''
        : selectedLesson.language === 'css'
        ? validateCssProgram(
            practiceCode,
            currentExercise.starterHtmlTemplate || '<div class="card">Preview</div>',
            [],
          ).previewHtml || ''
        : '';

    const runFallback = (): ExecutionResult => {
      if (selectedLesson.language === 'java') {
        return executeJavaProgram(practiceCode, currentExercise.testCases);
      }
      if (selectedLesson.language === 'javascript') {
        return executeJavaScriptClientFallback(practiceCode, currentExercise.testCases);
      }
      if (selectedLesson.language === 'html') {
        return validateHtmlProgram(practiceCode, currentExercise.testCases);
      }
      if (selectedLesson.language === 'css') {
        return validateCssProgram(
          practiceCode,
          currentExercise.starterHtmlTemplate || '<div>Preview</div>',
          currentExercise.testCases,
        );
      }
      return {
        language: 'python',
        passed: false,
        errorCategory: 'runtime',
        errorTitle: 'Python Service Unavailable',
        errorMessage: 'Unable to reach Python runner.',
        stdout: '',
        testResults: [],
        executionTimeMs: 0,
        stepsExecuted: 0,
      };
    };

    const handleRunPractice = async () => {
      setRunningPractice(true);
      let execResult: ExecutionResult;
      try {
        const resp = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: selectedLesson.language,
            code: practiceCode,
            testCases: currentExercise.testCases,
            starterHtmlTemplate: currentExercise.starterHtmlTemplate,
          }),
        });
        execResult = resp.ok ? ((await resp.json()) as ExecutionResult) : runFallback();
      } catch {
        execResult = runFallback();
      }
      setPracticeResult(execResult);
      setRunningPractice(false);
      if (execResult.passed) {
        onRecordPracticePass(currentExercise, selectedLesson);
      }
    };

    const handleSaveSnippet = async (kind: 'example' | 'note') => {
      await onSaveExampleToJournal({
        language: selectedLesson.language,
        topic: selectedLesson.title,
        questId: selectedLesson.id,
        kingdomId: 'syntax-forest',
        monsterId: 'syntax-goblin',
        monsterName:
          kind === 'example'
            ? `${langCfg.name} Example: ${selectedLesson.title}`
            : `Study Note: ${selectedLesson.title}`,
        errorCategory: selectedLesson.weakTopicCategory,
        buggyCode: selectedLesson.commonMistakes[0]?.wrongCode || selectedLesson.syntaxSnippet,
        correctedCode: selectedLesson.exampleCode,
        explanation: selectedLesson.intro,
        lessonLearned: selectedLesson.explanation[0],
        personalNote: studyNote.trim() || `Saved from ${langCfg.name} Academy`,
        status: 'example',
      });
      setJournalNotice(
        kind === 'example'
          ? 'Annotated example saved to your Adventurer’s Journal!'
          : 'Study note saved to your Adventurer’s Journal!',
      );
      if (kind === 'note') setStudyNote('');
    };

    const nextLesson = selectedLesson.nextLessonId
      ? LIBRARY_LESSONS.find((l) => l.id === selectedLesson.nextLessonId) || null
      : null;

    return (
      <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 py-10 space-y-8">
        {/* Top Breadcrumb & Bookmark Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242F26] pb-5">
          <button
            type="button"
            onClick={() => setSelectedLessonId(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#9FE870] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {langCfg.name} Academy &amp; Library
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleBookmark(selectedLesson.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isBookmarked
                  ? 'border-[#E5A93C] bg-[#241E12] text-[#E5A93C]'
                  : 'border-[#2E3A2F] bg-[#141A15] text-[#EAE4D3] hover:border-[#E5A93C]'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="h-3.5 w-3.5" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
              {isBookmarked ? 'Bookmarked' : 'Bookmark Lesson'}
            </button>

            <button
              type="button"
              onClick={() => onMarkLessonComplete(selectedLesson)}
              disabled={isCompleted}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-colors ${
                isCompleted
                  ? 'border border-[#9FE870]/45 bg-[#152418] text-[#9FE870] cursor-default'
                  : 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted
                ? 'Lesson Completed'
                : `Mark Lesson Complete (+${selectedLesson.xpReward} XP)`}
            </button>
          </div>
        </div>

        {/* 1. Lesson Header & Intro */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#E5A93C]">
            <LanguageEmblem language={selectedLesson.language} className="h-7 w-7" />
            <span className="font-semibold">{langCfg.name} Academy</span>
            <span aria-hidden="true">·</span>
            <span>{selectedLesson.level}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedLesson.moduleTitle}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#A3B1A0] tabular-nums">
              <Clock className="h-3.5 w-3.5" /> {selectedLesson.estimatedMinutes} min
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            {selectedLesson.title}
          </h1>
          <p className="text-base text-[#C4CEBE] max-w-3xl leading-relaxed">
            {selectedLesson.intro}
          </p>
        </div>

        {/* 2. Clear Explanation */}
        <section className="rounded-2xl border border-[#2C382E] bg-[#121814] p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
            Core Concept Breakdown
          </h2>
          {selectedLesson.explanation.map((para, i) => (
            <p key={i} className="text-sm text-[#B8C3B4] leading-relaxed">
              {para}
            </p>
          ))}
        </section>

        {/* 3. Interactive Visual Explanation */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
            Visual Explanation
          </h2>
          <VisualExplainerPanel
            kind={selectedLesson.visualType}
            language={selectedLesson.language}
          />
        </section>

        {/* 4 & 5. Syntax + Annotated Code Example */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
              Clean Syntax Pattern
            </h2>
            <pre className="rounded-lg border border-[#243026] bg-[#0B0F0D] p-4 font-mono text-xs text-[#9FE870] overflow-x-auto leading-relaxed">
              <code>{selectedLesson.syntaxSnippet}</code>
            </pre>
            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-[#E5A93C]">Step-by-Step Walkthrough</div>
              {selectedLesson.steps.map((s, idx) => (
                <div key={idx} className="rounded-lg bg-[#161E18] border border-[#253127] p-3 text-xs">
                  <div className="font-semibold text-[#EAE4D3]">
                    0{idx + 1}. {s.title}
                  </div>
                  <p className="mt-0.5 text-[#A3B1A0]">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
                  Annotated Working Example
                </h2>
                <button
                  type="button"
                  onClick={() => void handleSaveSnippet('example')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5A93C]/50 bg-[#1B1810] px-3 py-1.5 text-xs font-semibold text-[#E5A93C] hover:bg-[#241F13] cursor-pointer"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  Save Example to Journal
                </button>
              </div>
              <pre className="rounded-lg border border-[#243026] bg-[#0B0F0D] p-4 font-mono text-xs text-[#EAE4D3] overflow-x-auto leading-relaxed">
                <code>{selectedLesson.exampleCode}</code>
              </pre>
              <ul className="space-y-1.5 text-xs text-[#B5C0B2]">
                {selectedLesson.exampleAnnotations.map((note, idx) => (
                  <li key={idx}>• {note}</li>
                ))}
              </ul>
            </div>

            {journalNotice && (
              <div className="rounded-lg border border-[#9FE870]/45 bg-[#152418] px-3.5 py-2 text-xs text-[#9FE870]">
                {journalNotice}
              </div>
            )}
          </div>
        </div>

        {/* 6. Common Mistakes */}
        <section className="space-y-3">
          <HorizontalScrollRail
            ariaLabel="Common mistakes and fixes"
            itemCount={selectedLesson.commonMistakes.length}
            title={
              <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
                Common Mistakes &amp; Fixes
              </h2>
            }
          >
            {selectedLesson.commonMistakes.map((m, i) => (
              <div
                key={i}
                className="w-[310px] sm:w-[440px] lg:w-[490px] shrink-0 rounded-xl border border-[#2C382E] bg-[#121814] p-5 space-y-3"
              >
                <div className="text-sm font-semibold text-[#D47B3E]">{m.title}</div>
                <div className="grid grid-cols-1 gap-2 font-mono text-xs">
                  <div className="rounded bg-[#18100E] border border-[#3E2720] p-3 text-[#E7DED0] overflow-x-auto">
                    <div className="text-[10px] text-[#D47B3E] mb-1">Mistake</div>
                    <pre>{m.wrongCode}</pre>
                  </div>
                  <div className="rounded bg-[#0E1610] border border-[#263E2A] p-3 text-[#EAE4D3] overflow-x-auto">
                    <div className="text-[10px] text-[#9FE870] mb-1">Fix</div>
                    <pre>{m.fixedCode}</pre>
                  </div>
                </div>
                <p className="text-xs text-[#B5C0B2]">{m.reason}</p>
              </div>
            ))}
          </HorizontalScrollRail>
        </section>

        {/* 7. Interactive 3-Tier Practice Exercises */}
        <section className="rounded-2xl border border-[#334436] bg-[#111713] p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222D24] pb-4">
            <div>
              <div className="text-xs font-semibold text-[#E5A93C] uppercase tracking-wider">
                3-Tier Guided Practice Sandbox
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#EAE4D3]">
                {currentExercise.title}
              </h2>
              <p className="mt-1 text-xs text-[#B5C0B2]">{currentExercise.prompt}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#2C382E] bg-[#0D120F] p-1">
              {exercises.map((ex, idx) => {
                const exDone = completedPracticeIds.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setActiveTierIdx(idx);
                      setPracticeResult(null);
                      setShowSolution(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      activeTierIdx === idx
                        ? 'bg-[#212E24] text-[#9FE870]'
                        : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                    }`}
                  >
                    {exDone && <CheckCircle2 className="h-3 w-3 text-[#9FE870]" />}
                    {ex.tier}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-xl border border-[#29352B] bg-[#0B0F0D] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#222C24] bg-[#121814] text-xs">
                <span className="font-mono text-[#EAE4D3]">{langCfg.fileName}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeDrafts((prev) => ({
                        ...prev,
                        [currentExercise.id]: currentExercise.starterCode,
                      }));
                      setPracticeResult(null);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#2E3A2F] px-2.5 py-1 text-[11px] text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    className="inline-flex items-center gap-1 rounded border border-[#E5A93C]/45 px-2.5 py-1 text-[11px] text-[#E5A93C] cursor-pointer"
                  >
                    <Lightbulb className="h-3 w-3" /> {showSolution ? 'Hide Solution' : 'Solution'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRunPractice()}
                    disabled={runningPractice}
                    className="inline-flex items-center gap-1.5 rounded bg-[#9FE870] px-3 py-1 text-[11px] font-bold text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer"
                  >
                    <Play className="h-3 w-3" /> {runningPractice ? 'Running...' : 'Run Check'}
                  </button>
                </div>
              </div>

              <Editor
                height="260px"
                language={langCfg.monacoLanguage}
                theme="vs-dark"
                value={practiceCode}
                onChange={(val) =>
                  setPracticeDrafts((prev) => ({
                    ...prev,
                    [currentExercise.id]: val ?? '',
                  }))
                }
                options={{
                  minimap: { enabled: false },
                  fontSize: 13.5,
                  fontFamily: 'JetBrains Mono, monospace',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: selectedLesson.language === 'python' ? 4 : 2,
                  padding: { top: 12, bottom: 12 },
                }}
              />
            </div>

            <div className="lg:col-span-5 space-y-3 flex flex-col justify-between">
              {isHtmlOrCss && (
                <div className="rounded-lg border border-[#29352B] bg-[#0D130F] overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#222C24] text-[11px] text-[#9FE870]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> Live Practice Preview
                    </span>
                    <span className="font-mono">{selectedLesson.language.toUpperCase()}</span>
                  </div>
                  <iframe
                    title="Library Practice Live Preview"
                    sandbox=""
                    srcDoc={practiceResult?.previewHtml || livePreviewHtml}
                    className="w-full h-36 bg-[#101612] border-0"
                  />
                </div>
              )}

              {showSolution && (
                <div className="rounded-lg border border-[#E5A93C]/50 bg-[#1B1810] p-3 text-xs">
                  <div className="font-semibold text-[#E5A93C] mb-1">Reference Solution</div>
                  <pre className="font-mono text-[11px] text-[#EAE4D3] overflow-x-auto">
                    {currentExercise.solutionCode}
                  </pre>
                </div>
              )}

              {!practiceResult ? (
                <div className="rounded-lg border border-[#242F26] bg-[#0D120F] p-4 text-xs text-[#A3B1A0]">
                  Edit the code on the left and click <strong className="text-[#9FE870]">Run Check</strong> to execute tests and get instant feedback.
                </div>
              ) : (
                <div
                  className={`rounded-lg border p-3.5 text-xs space-y-2 ${
                    practiceResult.passed
                      ? 'border-[#9FE870]/50 bg-[#142318] text-[#9FE870]'
                      : 'border-[#D47B3E]/55 bg-[#221511] text-[#EAE4D3]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {practiceResult.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-[#9FE870]" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-[#D47B3E]" />
                    )}
                    <span>{practiceResult.errorTitle}</span>
                  </div>
                  <p className="text-[#EAE4D3]/90">{practiceResult.errorMessage}</p>
                  {practiceResult.specificHint && !practiceResult.passed && (
                    <p className="text-[#E5A93C]">Hint: {practiceResult.specificHint}</p>
                  )}
                  {practiceResult.stdout && (
                    <pre className="rounded bg-[#0B0F0D] p-2 font-mono text-[11px] text-[#EAE4D3] overflow-x-auto">
                      {practiceResult.stdout}
                    </pre>
                  )}
                  <div className="space-y-1">
                    {practiceResult.testResults.map((tr) => (
                      <div key={tr.id} className="flex items-center justify-between text-[11px]">
                        <span>{tr.label}</span>
                        <span className={tr.passed ? 'text-[#9FE870]' : 'text-[#D47B3E]'}>
                          {tr.passed ? 'Pass' : `Expected ${tr.expectedOutput}, got ${tr.actualOutput || '(error)'}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 8. Quick Check Mini-Quiz & Personal Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#EAE4D3]">
              Quick Concept Check
            </h2>
            <p className="text-sm text-[#EAE4D3]">{selectedLesson.miniQuiz.question}</p>
            <div className="grid grid-cols-1 gap-2">
              {selectedLesson.miniQuiz.options.map((opt, idx) => {
                const chosen = quizChoice === idx;
                const isCorrect = idx === selectedLesson.miniQuiz.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuizChoice(idx)}
                    className={`rounded-lg border px-4 py-2.5 text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      chosen
                        ? isCorrect
                          ? 'border-[#9FE870] bg-[#16271A] text-[#9FE870]'
                          : 'border-[#D47B3E] bg-[#251511] text-[#D47B3E]'
                        : 'border-[#29352B] bg-[#151C16] text-[#EAE4D3] hover:border-[#E5A93C]'
                    }`}
                  >
                    <span>{opt}</span>
                    {chosen &&
                      (isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0" />
                      ))}
                  </button>
                );
              })}
            </div>
            {quizChoice !== null && (
              <div className="rounded-lg border border-[#2B372D] bg-[#0F1511] p-3 text-xs text-[#C7D1C5]">
                {selectedLesson.miniQuiz.explanation}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#2C382E] bg-[#121814] p-6 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#EAE4D3] mb-2">
                Personal Study Note
              </h2>
              <p className="text-xs text-[#A3B1A0] mb-3">
                Write your takeaway from this lesson and archive it directly inside your Adventurer’s Journal.
              </p>
              <textarea
                rows={4}
                value={studyNote}
                onChange={(e) => setStudyNote(e.target.value)}
                placeholder="Key rule or bug pattern to remember..."
                className="w-full rounded-lg border border-[#2B372D] bg-[#0D120F] p-3 text-xs text-[#EAE4D3] placeholder:text-[#667365] focus:outline-none focus:border-[#9FE870]"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleSaveSnippet('note')}
              disabled={!studyNote.trim()}
              className="w-full rounded-lg border border-[#E5A93C]/55 bg-[#1B1810] py-2.5 text-xs font-semibold text-[#E5A93C] hover:bg-[#252014] disabled:opacity-50 cursor-pointer"
            >
              Save Note to Journal
            </button>
          </div>
        </div>

        {/* Next Lesson Footer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2C382E] bg-[#121814] p-6">
          <button
            type="button"
            onClick={() => setSelectedLessonId(null)}
            className="text-xs font-semibold text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
          >
            Return to All Lessons
          </button>
          {nextLesson && (
            <button
              type="button"
              onClick={() => openLessonDetail(nextLesson)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#9FE870] px-5 py-2.5 text-xs font-bold text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer"
            >
              Next Lesson: {nextLesson.title}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ======================== LIBRARY HOMEPAGE ========================
  const activeShelfLessons =
    quickShelfTab === 'recommended'
      ? recommendedLessons
      : quickShelfTab === 'recent'
      ? recentLessonObjs
      : bookmarkedLessonObjs;

  return (
    <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 py-8 xl:pr-14 space-y-7">
      {/* Compact Atmospheric Sanctuary Hero Banner */}
      <div className="relative rounded-2xl border border-[#2C382E] bg-[#101612] overflow-hidden">
        <img
          src={ART_ASSETS.librarySanctuary}
          alt="Grand arcane programming library sanctuary with glowing scrolls"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,15,13,0.94) 0%, rgba(11,15,13,0.78) 60%, rgba(11,15,13,0.5) 100%)',
          }}
        />
        <div className="relative z-10 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="font-label text-xs font-semibold tracking-[0.24em] text-[#E5A93C] uppercase">
              Codeverse Grand Library
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
              Five Language Academies &amp; Interactive Lessons
            </h1>
            <p className="mt-2 text-sm text-[#B5C0B2] leading-relaxed">
              Browse academies, topic collections, and 3-tier practice modules sideways with instant visual explainers.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="library-search" className="sr-only">
              Search programming lessons
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-[#8E9B8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="library-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, loops, flexbox..."
                className="w-full rounded-xl border border-[#344336] bg-[#0B0F0D]/90 pl-10 pr-4 py-2.5 text-xs text-[#EAE4D3] placeholder:text-[#738072] focus:outline-none focus:border-[#9FE870]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5 Language Academies (Horizontal Scroll Rail) */}
      <HorizontalScrollRail
        ariaLabel="Language Academies"
        itemCount={LANGUAGE_LIST.length}
        title={
          <h2 className="font-display text-xl font-bold text-[#EAE4D3]">
            Language Academies
          </h2>
        }
        subtitle={
          <span className="text-xs text-[#A3B1A0] tabular-nums">
            {completedLessons.length} / {LIBRARY_LESSONS.length} Lessons Completed across 5 academies
          </span>
        }
      >
        {LANGUAGE_LIST.map((lang) => {
          const lessons = getLessonsByLanguage(lang.id);
          const doneCount = lessons.filter((l) => completedLessons.includes(l.id)).length;
          const pct = Math.round((doneCount / Math.max(1, lessons.length)) * 100);
          const nextForLang =
            lessons.find((l) => !completedLessons.includes(l.id)) || lessons[0];

          return (
            <div
              key={lang.id}
              className={`w-[245px] sm:w-[265px] shrink-0 rounded-xl border p-4.5 flex flex-col justify-between transition-all ${
                filterLang === lang.id
                  ? 'border-[#9FE870] bg-[#152018]'
                  : 'border-[#2C382E] bg-[#121814] hover:border-[#E5A93C]/65'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <LanguageEmblem language={lang.id} className="h-9 w-9" />
                  <span className="font-mono text-xs text-[#9FE870] tabular-nums">
                    {pct}%
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-base font-bold text-[#EAE4D3]">
                  {lang.name} Academy
                </h3>
                <p className="mt-0.5 text-xs text-[#A3B1A0] tabular-nums">
                  {doneCount}/{lessons.length} Topics Complete
                </p>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#1C241E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#9FE870] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-3.5 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onChangeLanguage(lang.id);
                    if (nextForLang) openLessonDetail(nextForLang);
                  }}
                  className="w-full rounded-lg bg-[#9FE870] py-2 text-xs font-bold text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer"
                >
                  {doneCount > 0 ? 'Continue Learning' : 'Start Academy'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFilterLang((cur) => (cur === lang.id ? 'all' : lang.id))
                  }
                  className="w-full rounded-lg border border-[#2C382E] py-1.5 text-[11px] font-medium text-[#A3B1A0] hover:text-[#EAE4D3] cursor-pointer"
                >
                  {filterLang === lang.id ? 'Show All Languages' : `Filter ${lang.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </HorizontalScrollRail>

      {/* Recommended / Recently Viewed / Bookmarked Horizontal Study Shelf */}
      <div className="rounded-2xl border border-[#2C382E] bg-[#101612]/90 p-5">
        <HorizontalScrollRail
          ariaLabel="Personal study shelf"
          itemCount={activeShelfLessons.length}
          title={
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#283329] bg-[#0D130F] p-1">
              <button
                type="button"
                onClick={() => setQuickShelfTab('recommended')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  quickShelfTab === 'recommended'
                    ? 'bg-[#212E24] text-[#E5A93C]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Recommended ({recommendedLessons.length})
              </button>
              <button
                type="button"
                onClick={() => setQuickShelfTab('recent')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  quickShelfTab === 'recent'
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Recently Viewed ({recentLessonObjs.length})
              </button>
              <button
                type="button"
                onClick={() => setQuickShelfTab('bookmarked')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  quickShelfTab === 'bookmarked'
                    ? 'bg-[#212E24] text-[#E5A93C]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
                Bookmarked ({bookmarkedLessonObjs.length})
              </button>
            </div>
          }
        >
          {activeShelfLessons.length === 0 ? (
            <div className="w-full rounded-xl border border-[#242F26] bg-[#131A15] px-5 py-4 text-xs text-[#8E9B8C]">
              {quickShelfTab === 'recent'
                ? 'Open any curriculum module below to build your quick-resume reading trail.'
                : 'Bookmark any topic card below to pin key lessons here.'}
            </div>
          ) : (
            activeShelfLessons.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => openLessonDetail(l)}
                className="w-[265px] sm:w-[290px] shrink-0 flex items-center justify-between gap-3 rounded-xl border border-[#283329] bg-[#161E18] px-4 py-3 text-left hover:border-[#9FE870]/65 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#9FE870]">
                    <LanguageEmblem language={l.language} className="h-4 w-4 shrink-0" />
                    <span>
                      {LANGUAGE_ADAPTERS[l.language].name} · {l.level}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#EAE4D3] truncate">
                    {l.title}
                  </div>
                  <div className="text-[11px] text-[#8E9B8C] truncate">{l.moduleTitle}</div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-[#A3B1A0] shrink-0" />
              </button>
            ))
          )}
        </HorizontalScrollRail>
      </div>

      {/* Filters & Horizontal Curriculum Modules Rail */}
      <HorizontalScrollRail
        ariaLabel="Curriculum modules"
        itemCount={filteredLessons.length}
        title={
          <h2 className="font-display text-xl font-bold text-[#EAE4D3]">
            Curriculum Modules ({filteredLessons.length})
          </h2>
        }
        subtitle={
          <span className="text-xs text-[#9AA898]">
            Browse all filtered lessons sideways — click any module to open its visual explainer and 3-tier practice sandbox
          </span>
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter library by language"
              value={filterLang}
              onChange={(e) => setFilterLang(e.target.value as 'all' | LanguageId)}
              className="rounded-lg border border-[#2C382E] bg-[#111713] px-3 py-1.5 text-xs text-[#EAE4D3]"
            >
              <option value="all">All Languages</option>
              {LANGUAGE_LIST.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1">
              <button
                type="button"
                onClick={() => setFilterLevel('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  filterLevel === 'all' ? 'bg-[#212E24] text-[#9FE870]' : 'text-[#A3B1A0]'
                }`}
              >
                All
              </button>
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setFilterLevel(lvl)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                    filterLevel === lvl ? 'bg-[#212E24] text-[#9FE870]' : 'text-[#A3B1A0]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {filteredLessons.length === 0 ? (
          <div className="w-full rounded-2xl border border-[#2C382E] bg-[#121814] p-8 text-center text-sm text-[#A3B1A0]">
            No curriculum lessons match your current search or filters.
          </div>
        ) : (
          filteredLessons.map((lesson) => {
            const done = completedLessons.includes(lesson.id);
            const saved = bookmarkedLessons.includes(lesson.id);
            const langCfg = LANGUAGE_ADAPTERS[lesson.language];
            const practicesDone = lesson.practiceExercises.filter((ex) =>
              completedPracticeIds.includes(ex.id),
            ).length;

            return (
              <article
                key={lesson.id}
                className="w-[290px] sm:w-[320px] shrink-0 rounded-2xl border border-[#2C382E] bg-[#121814] p-5 flex flex-col justify-between hover:border-[#E5A93C]/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 text-[#E5A93C] font-semibold">
                      <LanguageEmblem language={lesson.language} className="h-5 w-5" />
                      {langCfg.name} · {lesson.level}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(lesson.id)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark topic'}
                      className="text-[#A3B1A0] hover:text-[#E5A93C] cursor-pointer"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4 text-[#E5A93C]" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-2.5 font-display text-lg font-bold text-[#EAE4D3] truncate">
                    {lesson.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#A3B1A0] leading-relaxed line-clamp-2">
                    {lesson.intro}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#222C24] flex items-center justify-between gap-2">
                  <div className="font-mono text-[11px] text-[#A3B1A0] tabular-nums">
                    {practicesDone}/3 Practice · +{lesson.xpReward} XP
                  </div>
                  <button
                    type="button"
                    onClick={() => openLessonDetail(lesson)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      done
                        ? 'border border-[#9FE870]/50 bg-[#162519] text-[#9FE870]'
                        : 'bg-[#9FE870] text-[#0B0F0D] hover:bg-[#b2f088]'
                    }`}
                  >
                    {done ? 'Review' : 'Open Lesson'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </HorizontalScrollRail>
    </div>
  );
};
