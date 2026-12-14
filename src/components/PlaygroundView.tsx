import React, { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Play,
  RotateCcw,
  BookMarked,
  Eye,
  CheckCircle2,
  AlertTriangle,
  FolderPlus,
  Code2,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { LANGUAGE_ADAPTERS, LANGUAGE_LIST } from '../engine/languageAdapters';
import { ExecutionResult, LanguageId, TestCase } from '../engine/types';
import { executeJavaProgram } from '../engine/javaRunner';
import { executeJavaScriptClientFallback } from '../engine/jsRunner';
import { validateHtmlProgram } from '../engine/htmlValidator';
import { validateCssProgram } from '../engine/cssValidator';
import { JournalEntryDoc } from '../firebase';
import { LanguageEmblem } from './LanguageEmblems';
import { HorizontalScrollRail } from './HorizontalScrollRail';

interface PlaygroundViewProps {
  activeLanguage: LanguageId;
  onChangeLanguage: (lang: LanguageId) => void;
  onSaveSnippetToJournal: (
    entry: Omit<JournalEntryDoc, 'id' | 'userId' | 'createdAt'>,
  ) => Promise<void> | void;
}

interface PlaygroundTemplateItem {
  id: string;
  kind: 'template' | 'challenge';
  language: LanguageId;
  title: string;
  subtitle: string;
  code: string;
  htmlFixture?: string;
  testCases?: TestCase[];
}

interface SavedPlaygroundProject {
  id: string;
  language: LanguageId;
  title: string;
  code: string;
  cssHtmlFixture?: string;
  savedAt: string;
}

const SAVED_PROJECTS_KEY = 'debug_quest_playground_projects_v1';

const STARTER_TEMPLATES: Record<LanguageId, string> = {
  java: `public class Main {
  public static void main(String[] args) {
    int level = 5;
    String realm = "Codeverse";
    for (int i = 1; i <= 3; i++) {
      System.out.println(realm + " Pulse #" + (i * level));
    }
  }
}`,
  javascript: `const kingdoms = ["Syntax Forest", "Loop Labyrinth", "Array Arena"];
kingdoms.forEach((realm, idx) => {
  console.log(\`0\${idx + 1}. \${realm} -> Restored\`);
});`,
  python: `def forge_runes(count):
    return [i * 10 for i in range(1, count + 1)]

print("Runes:", forge_runes(4))`,
  html: `<main>
  <header>
    <h1>Codeverse Field Blueprint</h1>
    <p>Experiment freely with semantic HTML tags and live preview.</p>
  </header>
  <section>
    <ul>
      <li>Semantic Landmarks</li>
      <li>Accessible Forms &amp; Alt Text</li>
    </ul>
  </section>
</main>`,
  css: `.sanctuary-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #9FE870;
  background-color: #162219;
  color: #EAE4D3;
}

.badge {
  color: #0B0F0D;
  background-color: #9FE870;
  padding: 6px 12px;
  border-radius: 8px;
  font-weight: 700;
}`,
};

const DEFAULT_CSS_HTML = `<div class="sanctuary-card">
  <div>
    <strong>Prism Sandbox</strong>
    <div style="font-size:12px;color:#A3B1A0;margin-top:4px;">Live CSS Flexbox &amp; Box Model</div>
  </div>
  <span class="badge">ACTIVE</span>
</div>`;

const PLAYGROUND_PRESETS: PlaygroundTemplateItem[] = [
  {
    id: 'tpl-java-loop',
    kind: 'template',
    language: 'java',
    title: 'Java Citadel Loop',
    subtitle: 'Variables & for-loop output',
    code: STARTER_TEMPLATES.java,
  },
  {
    id: 'tpl-js-array',
    kind: 'template',
    language: 'javascript',
    title: 'JS Realm Mapper',
    subtitle: 'Array iteration & template strings',
    code: STARTER_TEMPLATES.javascript,
  },
  {
    id: 'tpl-py-runes',
    kind: 'template',
    language: 'python',
    title: 'Python Rune Forge',
    subtitle: 'List comprehension helper',
    code: STARTER_TEMPLATES.python,
  },
  {
    id: 'tpl-html-card',
    kind: 'template',
    language: 'html',
    title: 'HTML Blueprint',
    subtitle: 'Semantic landmarks & headings',
    code: STARTER_TEMPLATES.html,
  },
  {
    id: 'tpl-css-flex',
    kind: 'template',
    language: 'css',
    title: 'CSS Prism Flex',
    subtitle: 'Flex alignment & emerald theme',
    code: STARTER_TEMPLATES.css,
    htmlFixture: DEFAULT_CSS_HTML,
  },
  {
    id: 'chg-java-sum',
    kind: 'challenge',
    language: 'java',
    title: 'Challenge: Sum of Runes',
    subtitle: 'Print the total sum 15 from 1..5',
    code: `public class Main {
  public static void main(String[] args) {
    int sum = 0;
    for (int i = 1; i <= 5; i++) {
      // Fix: add i instead of subtracting
      sum -= i;
    }
    System.out.println(sum);
  }
}`,
    testCases: [
      {
        id: 'pg-java-sum',
        label: 'Prints 15',
        inputDescription: 'Sum 1..5',
        expectedOutput: '15',
      },
    ],
  },
  {
    id: 'chg-js-filter',
    kind: 'challenge',
    language: 'javascript',
    title: 'Challenge: Even Vaults',
    subtitle: 'Log "2,4,6" from [1..6]',
    code: `const nums = [1, 2, 3, 4, 5, 6];
// Fix: keep even numbers (n % 2 === 0)
const evens = nums.filter(n => n % 2 === 1);
console.log(evens.join(","));`,
    testCases: [
      {
        id: 'pg-js-even',
        label: 'Outputs 2,4,6',
        inputDescription: 'Filter even numbers',
        expectedOutput: '2,4,6',
      },
    ],
  },
  {
    id: 'chg-py-fact',
    kind: 'challenge',
    language: 'python',
    title: 'Challenge: Spiral Base Case',
    subtitle: 'Print factorial(4) -> 24',
    code: `def factorial(n):
    if n <= 1:
        return 0  # Fix base case to return 1
    return n * factorial(n - 1)

print(factorial(4))`,
    testCases: [
      {
        id: 'pg-py-fact',
        label: 'Outputs 24',
        inputDescription: 'factorial(4)',
        expectedOutput: '24',
      },
    ],
  },
  {
    id: 'chg-html-hero',
    kind: 'challenge',
    language: 'html',
    title: 'Challenge: Accessible Banner',
    subtitle: 'Add a <main> landmark and <h1>',
    code: `<section>
  <div>Codeverse Gate</div>
  <p>Enter the sanctuary.</p>
</section>`,
    testCases: [
      {
        id: 'pg-html-main',
        label: 'Contains <main> and <h1>',
        inputDescription: 'Semantic heading & landmark',
        expectedOutput: 'main + h1',
      },
    ],
  },
  {
    id: 'chg-css-center',
    kind: 'challenge',
    language: 'css',
    title: 'Challenge: Center Flex Card',
    subtitle: 'Set display: flex & align-items: center',
    code: `.sanctuary-card {
  display: block;
  padding: 18px;
  border: 1px solid #9FE870;
  background-color: #162219;
  color: #EAE4D3;
}`,
    htmlFixture: DEFAULT_CSS_HTML,
    testCases: [
      {
        id: 'pg-css-flex',
        label: 'Uses display: flex',
        inputDescription: 'Flexbox layout rule',
        expectedOutput: 'display: flex',
      },
    ],
  },
];

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  activeLanguage,
  onChangeLanguage,
  onSaveSnippetToJournal,
}) => {
  const [selectedLang, setSelectedLang] = useState<LanguageId>(activeLanguage);
  const [drafts, setDrafts] = useState<Record<LanguageId, string>>({
    ...STARTER_TEMPLATES,
  });
  const [cssHtmlTemplate, setCssHtmlTemplate] = useState(DEFAULT_CSS_HTML);
  const [activeChallenge, setActiveChallenge] = useState<PlaygroundTemplateItem | null>(null);
  const [collectionTab, setCollectionTab] = useState<'templates' | 'challenges' | 'saved'>(
    'templates',
  );
  const [savedProjects, setSavedProjects] = useState<SavedPlaygroundProject[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_PROJECTS_KEY);
      if (raw) return JSON.parse(raw) as SavedPlaygroundProject[];
    } catch {
      // ignore
    }
    return [];
  });
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [running, setRunning] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(savedProjects));
    } catch {
      // ignore
    }
  }, [savedProjects]);

  const langCfg = LANGUAGE_ADAPTERS[selectedLang];
  const code = drafts[selectedLang];
  const isPreview = selectedLang === 'html' || selectedLang === 'css';

  const livePreviewHtml = useMemo(() => {
    if (selectedLang === 'html') return validateHtmlProgram(code, []).previewHtml || '';
    if (selectedLang === 'css') return validateCssProgram(code, cssHtmlTemplate, []).previewHtml || '';
    return '';
  }, [selectedLang, code, cssHtmlTemplate]);

  const handleSelectLanguage = (lang: LanguageId) => {
    setSelectedLang(lang);
    onChangeLanguage(lang);
    setActiveChallenge(null);
    setResult(null);
    setSavedNotice(null);
  };

  const loadPreset = (item: PlaygroundTemplateItem) => {
    setSelectedLang(item.language);
    onChangeLanguage(item.language);
    setDrafts((prev) => ({ ...prev, [item.language]: item.code }));
    if (item.htmlFixture) {
      setCssHtmlTemplate(item.htmlFixture);
    }
    setActiveChallenge(item.kind === 'challenge' ? item : null);
    setResult(null);
    setSavedNotice(null);
  };

  const loadSavedProject = (proj: SavedPlaygroundProject) => {
    setSelectedLang(proj.language);
    onChangeLanguage(proj.language);
    setDrafts((prev) => ({ ...prev, [proj.language]: proj.code }));
    if (proj.cssHtmlFixture) {
      setCssHtmlTemplate(proj.cssHtmlFixture);
    }
    setActiveChallenge(null);
    setResult(null);
    setSavedNotice(`Loaded "${proj.title}"`);
  };

  const handleSaveProject = () => {
    const newProject: SavedPlaygroundProject = {
      id: `proj-${Date.now()}`,
      language: selectedLang,
      title: `${langCfg.name} Forge #${savedProjects.length + 1}`,
      code,
      cssHtmlFixture: selectedLang === 'css' ? cssHtmlTemplate : undefined,
      savedAt: new Date().toLocaleDateString(),
    };
    setSavedProjects((prev) => [newProject, ...prev].slice(0, 12));
    setCollectionTab('saved');
    setSavedNotice(`Saved "${newProject.title}" to Playground Projects!`);
  };

  const handleRunSandbox = async () => {
    setRunning(true);
    setSavedNotice(null);

    const activeCases: TestCase[] =
      activeChallenge && activeChallenge.language === selectedLang && activeChallenge.testCases
        ? activeChallenge.testCases
        : isPreview
        ? []
        : [
            {
              id: 'playground-run',
              label: 'Sandbox Execution',
              inputDescription: 'Free-play run',
              expectedOutput: '',
            },
          ];

    const runFallback = (): ExecutionResult => {
      if (selectedLang === 'java') return executeJavaProgram(code, activeCases);
      if (selectedLang === 'javascript') return executeJavaScriptClientFallback(code, activeCases);
      if (selectedLang === 'html') return validateHtmlProgram(code, activeCases);
      if (selectedLang === 'css') return validateCssProgram(code, cssHtmlTemplate, activeCases);
      return {
        language: 'python',
        passed: false,
        errorCategory: 'runtime',
        errorTitle: 'Python Service Unavailable',
        errorMessage: 'Unable to reach Python execution endpoint.',
        stdout: '',
        testResults: [],
        executionTimeMs: 0,
        stepsExecuted: 0,
      };
    };

    let execResult: ExecutionResult;
    try {
      const resp = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: selectedLang,
          code,
          testCases: activeCases,
          starterHtmlTemplate: cssHtmlTemplate,
        }),
      });
      execResult = resp.ok ? ((await resp.json()) as ExecutionResult) : runFallback();
    } catch {
      execResult = runFallback();
    }

    if (!activeChallenge && execResult.errorCategory === 'logical') {
      execResult = {
        ...execResult,
        passed: true,
        errorCategory: 'none',
        errorTitle: `${langCfg.name} Sandbox Executed`,
        errorMessage: 'Program ran cleanly without syntax or runtime errors.',
      };
    }

    setResult(execResult);
    setRunning(false);
  };

  const handleSaveToJournal = async () => {
    await onSaveSnippetToJournal({
      language: selectedLang,
      topic: `Playground Sandbox (${langCfg.name})`,
      questId: `playground-${selectedLang}`,
      kingdomId: 'syntax-forest',
      monsterId: 'syntax-goblin',
      monsterName: `${langCfg.name} Sandbox Snippet`,
      errorCategory: selectedLang === 'html' ? 'markup' : selectedLang === 'css' ? 'style' : 'syntax',
      buggyCode: STARTER_TEMPLATES[selectedLang],
      correctedCode: code,
      explanation: `Saved experiment from the ${langCfg.name} Code Playground.`,
      lessonLearned: result?.stdout
        ? `Output: ${result.stdout.slice(0, 240)}`
        : 'Free-play code experimentation.',
      personalNote: 'Playground snippet',
      status: 'example',
    });
    setSavedNotice('Snippet archived in your Adventurer’s Journal!');
  };

  const visiblePresets = PLAYGROUND_PRESETS.filter((p) =>
    collectionTab === 'templates' ? p.kind === 'template' : p.kind === 'challenge',
  );

  return (
    <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-6 py-8 xl:pr-14 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="font-label text-xs font-semibold tracking-[0.22em] text-[#E5A93C] uppercase">
            Free-Play Sandbox · All 5 Languages
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#EAE4D3]">
            Codeverse Forge &amp; Playground
          </h1>
          <p className="mt-1 text-sm text-[#A3B1A0]">
            Scroll horizontally through starter templates, quick coding challenges, or saved projects — then test live below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C382E] bg-[#111713] p-1">
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSelectLanguage(l.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  selectedLang === l.id
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setDrafts((prev) => ({ ...prev, [selectedLang]: STARTER_TEMPLATES[selectedLang] }));
              setActiveChallenge(null);
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3A2F] bg-[#141A15] px-3 py-2 text-xs font-medium text-[#EAE4D3] hover:border-[#E5A93C] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>

          <button
            type="button"
            onClick={() => void handleRunSandbox()}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9FE870] px-4 py-2 text-xs font-bold text-[#0B0F0D] hover:bg-[#b2f088] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? 'Executing...' : langCfg.runLabel}
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Collection Bar: Templates / Coding Challenges / Saved Projects */}
      <div className="rounded-2xl border border-[#28342A] bg-[#101612]/90 p-4">
        <HorizontalScrollRail
          ariaLabel="Playground templates, challenges, and saved projects"
          itemCount={collectionTab === 'saved' ? savedProjects.length : visiblePresets.length}
          title={
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#283329] bg-[#0D130F] p-1">
              <button
                type="button"
                onClick={() => setCollectionTab('templates')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  collectionTab === 'templates'
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                Templates (5)
              </button>
              <button
                type="button"
                onClick={() => setCollectionTab('challenges')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  collectionTab === 'challenges'
                    ? 'bg-[#212E24] text-[#E5A93C]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Coding Challenges (5)
              </button>
              <button
                type="button"
                onClick={() => setCollectionTab('saved')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  collectionTab === 'saved'
                    ? 'bg-[#212E24] text-[#9FE870]'
                    : 'text-[#A3B1A0] hover:text-[#EAE4D3]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Saved Projects ({savedProjects.length})
              </button>
            </div>
          }
        >
          {collectionTab === 'saved' ? (
            savedProjects.length === 0 ? (
              <div className="w-full rounded-xl border border-[#242F26] bg-[#131A15] px-4 py-3 text-xs text-[#8E9B8C]">
                No saved projects yet — click <strong>Save Project</strong> in the editor toolbar below to pin your code here.
              </div>
            ) : (
              savedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="w-[240px] sm:w-[260px] shrink-0 rounded-xl border border-[#2B372D] bg-[#141C16] p-3.5 flex items-center justify-between gap-2 hover:border-[#9FE870]/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => loadSavedProject(proj)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-[#9FE870]">
                      <LanguageEmblem language={proj.language} className="h-4 w-4 shrink-0" />
                      <span>
                        {LANGUAGE_ADAPTERS[proj.language].name} · {proj.savedAt}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#EAE4D3] truncate">
                      {proj.title}
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${proj.title}`}
                    onClick={() =>
                      setSavedProjects((prev) => prev.filter((p) => p.id !== proj.id))
                    }
                    className="p-1.5 rounded text-[#7F8C7E] hover:text-[#D47B3E] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )
          ) : (
            visiblePresets.map((item) => {
              const isSelected = activeChallenge?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => loadPreset(item)}
                  className={`w-[240px] sm:w-[265px] shrink-0 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#E5A93C] bg-[#1E1C13]'
                      : 'border-[#29352B] bg-[#141B16] hover:border-[#9FE870]/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-[#E5A93C] font-semibold">
                      <LanguageEmblem language={item.language} className="h-4 w-4" />
                      {LANGUAGE_ADAPTERS[item.language].name}
                    </span>
                    <span className="font-mono text-[10px] text-[#9FE870]">
                      {item.kind === 'challenge' ? 'Challenge' : 'Template'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-bold text-[#EAE4D3] truncate">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#9AA898] truncate">
                    {item.subtitle}
                  </div>
                </button>
              );
            })
          )}
        </HorizontalScrollRail>
      </div>

      {/* Main Monaco Editor & Live Output Split (Preserved Intact) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[#2C382E] bg-[#0E1310] overflow-hidden flex flex-col min-h-[460px]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#222D24] bg-[#131915] text-xs">
            <span className="inline-flex items-center gap-2 font-mono text-[#EAE4D3]">
              <LanguageEmblem language={selectedLang} className="h-5 w-5" />
              {selectedLang === 'java' ? 'Main.java' : langCfg.fileName}
              {activeChallenge && activeChallenge.language === selectedLang && (
                <span className="text-[#E5A93C]">· {activeChallenge.title}</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveProject}
                className="inline-flex items-center gap-1.5 rounded border border-[#344637] bg-[#162219] px-2.5 py-1 text-[11px] font-semibold text-[#9FE870] hover:border-[#9FE870] cursor-pointer"
              >
                <FolderPlus className="h-3 w-3" /> Save Project
              </button>
              <button
                type="button"
                onClick={() => void handleSaveToJournal()}
                className="inline-flex items-center gap-1.5 rounded border border-[#E5A93C]/50 bg-[#1B1810] px-2.5 py-1 text-[11px] font-semibold text-[#E5A93C] hover:bg-[#252014] cursor-pointer"
              >
                <BookMarked className="h-3 w-3" /> Save to Journal
              </button>
            </div>
          </div>

          {selectedLang === 'css' && (
            <div className="border-b border-[#222D24] bg-[#101612] px-4 py-2 text-xs">
              <label htmlFor="pg-css-html" className="text-[11px] text-[#E5A93C] font-semibold block mb-1">
                Preview HTML Fixture
              </label>
              <input
                id="pg-css-html"
                type="text"
                value={cssHtmlTemplate}
                onChange={(e) => setCssHtmlTemplate(e.target.value)}
                className="w-full rounded border border-[#283329] bg-[#0B0F0D] px-2.5 py-1 font-mono text-[11px] text-[#CBD6C8]"
              />
            </div>
          )}

          <div className="flex-1">
            <Editor
              height="430px"
              language={langCfg.monacoLanguage}
              theme="vs-dark"
              value={code}
              onChange={(val) =>
                setDrafts((prev) => ({ ...prev, [selectedLang]: val ?? '' }))
              }
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: 'JetBrains Mono, monospace',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: selectedLang === 'python' ? 4 : 2,
                padding: { top: 14, bottom: 14 },
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#2C382E] bg-[#121814] p-5 flex flex-col justify-between min-h-[460px] space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#222D24] pb-2.5">
              <h2 className="font-sans text-sm font-semibold tracking-normal text-[#EAE4D3]">
                {isPreview ? 'Live Browser Render & Validator' : 'Console Output & Diagnostics'}
              </h2>
              {result && (
                <span className="font-mono text-[11px] text-[#A3B1A0] tabular-nums">
                  {result.executionTimeMs}ms
                </span>
              )}
            </div>

            {isPreview && (
              <div className="rounded-xl border border-[#29362B] bg-[#0D130F] overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#222C24] text-[11px] text-[#9FE870]">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5" /> Live Preview
                  </span>
                  <span className="font-mono">{selectedLang.toUpperCase()}</span>
                </div>
                <iframe
                  title="Playground live preview"
                  sandbox=""
                  srcDoc={result?.previewHtml || livePreviewHtml}
                  className="w-full h-52 bg-[#101612] border-0"
                />
              </div>
            )}

            {!result ? (
              <div className="rounded-xl border border-[#242F26] bg-[#0D120F] p-4 text-xs text-[#A3B1A0]">
                {activeChallenge && activeChallenge.language === selectedLang ? (
                  <span>
                    <strong className="text-[#E5A93C]">{activeChallenge.title}:</strong>{' '}
                    {activeChallenge.subtitle}. Click <strong className="text-[#9FE870]">{langCfg.runLabel}</strong> to test your solution!
                  </span>
                ) : (
                  <span>
                    Press <strong className="text-[#9FE870]">{langCfg.runLabel}</strong> to run your {langCfg.name} code and inspect stdout or validation feedback.
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    result.passed
                      ? 'border-[#9FE870]/50 bg-[#152418] text-[#9FE870]'
                      : 'border-[#D47B3E]/55 bg-[#231511] text-[#D47B3E]'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {result.passed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{result.errorTitle}</span>
                  </div>
                  <p className="mt-1 text-[#EAE4D3]/90">{result.errorMessage}</p>
                  {result.specificHint && !result.passed && (
                    <p className="mt-1 text-[#E5A93C]">Hint: {result.specificHint}</p>
                  )}
                </div>

                <div className="rounded-xl border border-[#253127] bg-[#0B0F0D] p-3.5">
                  <div className="text-[11px] text-[#A3B1A0] mb-1.5">Output</div>
                  <pre className="font-mono text-xs text-[#EAE4D3] whitespace-pre-wrap">
                    {result.stdout || '(no console output)'}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {savedNotice && (
            <div className="rounded-lg border border-[#9FE870]/50 bg-[#152418] px-3.5 py-2 text-xs text-[#9FE870] text-center">
              {savedNotice}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
