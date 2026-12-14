import { useState, useEffect, useMemo } from 'react';
import {
  Brain,
  Timer,
  Briefcase,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Eye,
  EyeOff,
  Sparkles,
  Anchor,
  GitBranch,
  Play,
  Pause,
} from 'lucide-react';
import type { LeetCodeProblem, PatternMeta } from '../../types/problem';
import { ProgressStore, type CodeLanguage, type ReviewGrade } from '../../utils/progress';
import { extractCruxLines, buildPatternChoices } from '../../utils/study/crux';
import { getUrl } from '../../utils/url';
import CodeBlock from '../ui/CodeBlock';

export type PracticeTabMode = 'due' | 'sprint' | 'mock';

interface InterleavedPracticeModeProps {
  problems: LeetCodeProblem[];
  patterns: PatternMeta[];
}

function interleaveByPattern(list: LeetCodeProblem[]): LeetCodeProblem[] {
  const remaining = [...list];
  const out: LeetCodeProblem[] = [];
  let lastPattern = '';

  while (remaining.length > 0) {
    const idx = remaining.findIndex((p) => p.pattern !== lastPattern);
    const chosenIdx = idx === -1 ? 0 : idx;
    const [item] = remaining.splice(chosenIdx, 1);
    out.push(item);
    lastPattern = item.pattern;
  }
  return out;
}

function buildTimeComplexityChoices(problem: LeetCodeProblem): string[] {
  const actual = problem.optimal.complexity.time;
  const pool = ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)', 'O(N^2)', 'O(M * N)', 'O(2^N)'];
  const opts = [actual];
  for (const cand of pool) {
    if (opts.length >= 4) break;
    if (cand.toLowerCase() !== actual.toLowerCase()) {
      opts.push(cand);
    }
  }
  let seed = problem.id * 7919;
  for (let i = opts.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}

export default function InterleavedPracticeMode({
  problems,
  patterns,
}: InterleavedPracticeModeProps) {
  const [mode, setMode] = useState<PracticeTabMode>('due');
  const [hideTitle, setHideTitle] = useState(false);
  const [lang, setLang] = useState<CodeLanguage>('python');

  // === DUE QUEUE STATE ===
  const [dueQueue, setDueQueue] = useState<LeetCodeProblem[]>([]);
  const [dueIndex, setDueIndex] = useState(0);
  const [dueStage, setDueStage] = useState<1 | 2 | 3>(1);
  const [selectedPatternGuess, setSelectedPatternGuess] = useState<string | null>(null);
  const [revealedCruxLines, setRevealedCruxLines] = useState<number[]>([]);
  const [recallScratch, setRecallScratch] = useState('');
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // === SPRINT MODE STATE (10 cards, 30s each) ===
  const [sprintDeck, setSprintDeck] = useState<LeetCodeProblem[]>([]);
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintSecLeft, setSprintSecLeft] = useState(30);
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintPatternPick, setSprintPatternPick] = useState<string | null>(null);
  const [sprintTimePick, setSprintTimePick] = useState<string | null>(null);
  const [sprintResults, setSprintResults] = useState<
    Array<{ problem: LeetCodeProblem; patternOk: boolean; timeOk: boolean; secondsUsed: number }>
  >([]);

  // === TIMED MOCK STATE (25 min, 2 interleaved Medium/Hard problems) ===
  const [mockPair, setMockPair] = useState<LeetCodeProblem[]>([]);
  const [mockSeconds, setMockSeconds] = useState(25 * 60);
  const [mockRunning, setMockRunning] = useState(false);
  const [mockChecks, setMockChecks] = useState<Record<string, boolean>>({});
  const [mockRevealedSolution, setMockRevealedSolution] = useState<Record<number, boolean>>({});

  const problemsById = useMemo(() => new Map(problems.map((p) => [p.id, p])), [problems]);

  const buildDailyQueue = () => {
    const allIds = problems.map((p) => p.id);
    const dueIds = ProgressStore.getDueIds(allIds);
    const dueSet = new Set(dueIds);
    const dueProblems = dueIds
      .map((id) => problemsById.get(id))
      .filter((p): p is LeetCodeProblem => Boolean(p));

    // Fill up to 12 items prioritizing unmastered Anchors, then other unseen problems
    const solvedSet = new Set(ProgressStore.getSolvedIds());
    const anchors = problems.filter(
      (p) => p.schemaRole === 'anchor' && !dueSet.has(p.id) && !solvedSet.has(p.id)
    );
    const remaining = problems.filter(
      (p) => !dueSet.has(p.id) && p.schemaRole !== 'anchor' && !solvedSet.has(p.id)
    );

    const combined = [...dueProblems, ...interleaveByPattern(anchors), ...interleaveByPattern(remaining)];
    const fallback = combined.length > 0 ? combined : interleaveByPattern(problems);
    setDueQueue(fallback.slice(0, 15));
    setDueIndex(0);
    setDueStage(1);
    setSelectedPatternGuess(null);
    setRevealedCruxLines([]);
    setRecallScratch('');
  };

  const startNewSprint = () => {
    const shuffled = [...problems].sort(() => Math.random() - 0.5);
    const interleaved = interleaveByPattern(shuffled).slice(0, 10);
    setSprintDeck(interleaved);
    setSprintIdx(0);
    setSprintSecLeft(30);
    setSprintRunning(true);
    setSprintPatternPick(null);
    setSprintTimePick(null);
    setSprintResults([]);
  };

  const startNewMock = () => {
    const medHard = problems.filter((p) => p.difficulty !== 'Easy');
    const pool = medHard.length >= 2 ? medHard : problems;
    const first = pool[Math.floor(Math.random() * pool.length)];
    const secondPool = pool.filter((p) => p.pattern !== first.pattern && p.id !== first.id);
    const second =
      secondPool.length > 0
        ? secondPool[Math.floor(Math.random() * secondPool.length)]
        : pool.find((p) => p.id !== first.id) || first;

    setMockPair([first, second]);
    setMockSeconds(25 * 60);
    setMockRunning(false);
    setMockChecks({});
    setMockRevealedSolution({});
  };

  useEffect(() => {
    setLang(ProgressStore.getPreferredLanguage());
    buildDailyQueue();
    startNewSprint();
    setSprintRunning(false);
    startNewMock();

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qMode = params.get('mode');
      if (qMode === 'sprint' || qMode === 'mock' || qMode === 'due') {
        setMode(qMode);
        if (qMode === 'sprint') setSprintRunning(true);
      }
    }

    return ProgressStore.subscribe(() => {
      setLang(ProgressStore.getPreferredLanguage());
    });
  }, [problems]);

  // Sprint countdown
  useEffect(() => {
    if (mode !== 'sprint' || !sprintRunning || sprintIdx >= sprintDeck.length) return;
    if (sprintSecLeft <= 0) {
      // Auto-record timeout for current card
      const current = sprintDeck[sprintIdx];
      if (current) {
        setSprintResults((prev) => [
          ...prev,
          {
            problem: current,
            patternOk: sprintPatternPick === current.pattern,
            timeOk: sprintTimePick === current.optimal.complexity.time,
            secondsUsed: 30,
          },
        ]);
      }
      if (sprintIdx + 1 >= sprintDeck.length) {
        setSprintRunning(false);
        setSprintIdx(sprintDeck.length);
      } else {
        setSprintIdx((i) => i + 1);
        setSprintSecLeft(30);
        setSprintPatternPick(null);
        setSprintTimePick(null);
      }
      return;
    }

    const id = setInterval(() => {
      setSprintSecLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [mode, sprintRunning, sprintSecLeft, sprintIdx, sprintDeck, sprintPatternPick, sprintTimePick]);

  // Mock countdown
  useEffect(() => {
    if (mode !== 'mock' || !mockRunning || mockSeconds <= 0) return;
    const id = setInterval(() => setMockSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [mode, mockRunning, mockSeconds]);

  const currentDue = dueQueue[dueIndex];
  const dueChoices = useMemo(
    () => (currentDue ? buildPatternChoices(currentDue, patterns) : []),
    [currentDue, patterns]
  );

  const dueCode = useMemo(() => {
    if (!currentDue) return '';
    return lang === 'python' && currentDue.optimal.pythonCode
      ? currentDue.optimal.pythonCode
      : currentDue.optimal.code;
  }, [currentDue, lang]);

  const dueLang: CodeLanguage =
    currentDue && lang === 'python' && currentDue.optimal.pythonCode ? 'python' : 'typescript';

  const dueCruxLines = useMemo(
    () => (dueCode ? extractCruxLines(dueCode, dueLang, 3) : []),
    [dueCode, dueLang]
  );

  const anchorForCurrent = useMemo(() => {
    if (!currentDue?.anchorId) return undefined;
    return problemsById.get(currentDue.anchorId);
  }, [currentDue, problemsById]);

  const handleLanguageChange = (next: CodeLanguage) => {
    setLang(next);
    ProgressStore.setPreferredLanguage(next);
    setRevealedCruxLines([]);
  };

  const handleGradeDue = (grade: ReviewGrade) => {
    if (!currentDue) return;
    const wasConfident = ProgressStore.getConfidence(currentDue.id) === 'confident';
    const missedPattern = selectedPatternGuess !== currentDue.pattern;
    ProgressStore.recordReview(currentDue.id, grade, wasConfident && missedPattern);
    setSessionReviewed((c) => c + 1);

    if (dueIndex + 1 < dueQueue.length) {
      setDueIndex((i) => i + 1);
      setDueStage(1);
      setSelectedPatternGuess(null);
      setRevealedCruxLines([]);
      setRecallScratch('');
    } else {
      buildDailyQueue();
    }
  };

  const handleAdvanceSprintCard = () => {
    const current = sprintDeck[sprintIdx];
    if (!current) return;
    const used = Math.max(1, 30 - sprintSecLeft);
    setSprintResults((prev) => [
      ...prev,
      {
        problem: current,
        patternOk: sprintPatternPick === current.pattern,
        timeOk: sprintTimePick === current.optimal.complexity.time,
        secondsUsed: used,
      },
    ]);
    if (sprintIdx + 1 >= sprintDeck.length) {
      setSprintRunning(false);
      setSprintIdx(sprintDeck.length);
    } else {
      setSprintIdx((i) => i + 1);
      setSprintSecLeft(30);
      setSprintPatternPick(null);
      setSprintTimePick(null);
    }
  };

  const currentSprint = sprintDeck[sprintIdx];
  const sprintPatternChoices = useMemo(
    () => (currentSprint ? buildPatternChoices(currentSprint, patterns) : []),
    [currentSprint, patterns]
  );
  const sprintTimeChoices = useMemo(
    () => (currentSprint ? buildTimeComplexityChoices(currentSprint) : []),
    [currentSprint]
  );

  const formatMmSs = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#0a0a0a] border border-[#262626]">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#121212] border border-[#242424] gap-1">
          <button
            type="button"
            onClick={() => setMode('due')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-sans font-medium transition-colors ${
              mode === 'due'
                ? 'bg-[#1f1f1f] text-white border border-[#383838]'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Brain className="w-4 h-4 text-accent-cyan" />
            <span>Daily Due Queue (Interleaved)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('sprint');
              if (sprintIdx >= sprintDeck.length) startNewSprint();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-sans font-medium transition-colors ${
              mode === 'sprint'
                ? 'bg-[#1f1f1f] text-white border border-[#383838]'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Timer className="w-4 h-4 text-accent-amber" />
            <span>5-Min Pattern Sprint</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('mock')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-sans font-medium transition-colors ${
              mode === 'mock'
                ? 'bg-[#1f1f1f] text-white border border-[#383838]'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4 text-accent-emerald" />
            <span>25-Min Mock Pair</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHideTitle((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              hideTitle
                ? 'bg-[#1a1204] text-[#fbbf24] border-[#d97706]/40'
                : 'bg-[#121212] text-text-muted hover:text-white border-[#262626]'
            }`}
            title="Hide problem title so you don't recognize it by name"
          >
            {hideTitle ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hideTitle ? 'Title Hidden' : 'Blind Title: OFF'}</span>
          </button>

          <div className="inline-flex p-0.5 rounded-lg bg-[#141414] border border-[#262626] text-[11px] font-mono">
            <button
              type="button"
              onClick={() => handleLanguageChange('python')}
              className={`px-2 py-1 rounded-md transition-colors ${
                lang === 'python' ? 'bg-[#222222] text-white font-semibold' : 'text-text-muted'
              }`}
            >
              Python
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('typescript')}
              className={`px-2 py-1 rounded-md transition-colors ${
                lang === 'typescript' ? 'bg-[#222222] text-white font-semibold' : 'text-text-muted'
              }`}
            >
              TS
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE 1: INTERLEAVED DAILY DUE QUEUE (3-STAGE MICRO-RETRIEVAL)     */}
      {/* ================================================================= */}
      {mode === 'due' && currentDue && (
        <div className="space-y-5">
          {/* Queue Progress Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#0b0b0b] border border-[#1f1f1f] text-xs font-mono">
            <div className="flex items-center gap-3">
              <span className="text-accent-cyan">
                Card {dueIndex + 1} / {dueQueue.length}
              </span>
              <span className="text-text-dim">•</span>
              <span className="text-text-muted">Reviewed this session: {sessionReviewed}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#141414] border border-[#262626] text-text-secondary">
                {dueStage === 1
                  ? 'Stage 1/3 · Diagnose Pattern'
                  : dueStage === 2
                  ? 'Stage 2/3 · Faded Crux Recall'
                  : 'Stage 3/3 · Delta, Pitfall & Grade'}
              </span>
            </div>
          </div>

          {/* Unlabeled Problem Card */}
          <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white font-sans">
                {hideTitle ? `Mystery Interview Problem (#${dueIndex + 1})` : `#${currentDue.id} ${currentDue.title}`}
              </h2>
              <span className="text-xs font-mono text-text-muted">
                Pattern & Big-O hidden until Stage 3
              </span>
            </div>

            <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-4xl">
              {currentDue.statement}
            </p>

            {currentDue.examples.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentDue.examples.slice(0, 2).map((ex, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-[#060606] border border-[#1a1a1a] text-xs font-mono space-y-1"
                  >
                    <div>
                      <span className="text-text-muted">Input: </span>
                      <span className="text-text-primary">{ex.input}</span>
                    </div>
                    <div>
                      <span className="text-text-muted">Output: </span>
                      <span className="text-accent-emerald">{ex.output}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentDue.constraints.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#181818]">
                <span className="text-[11px] font-mono text-accent-amber uppercase tracking-wider">
                  Constraint Cues:
                </span>
                {currentDue.constraints.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded bg-[#111111] border border-[#242424] text-[11px] font-mono text-text-secondary"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* STAGE 1: Pattern Discrimination */}
          {dueStage === 1 && (
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white font-sans">
                  1. Which algorithmic pattern unlocks this within optimal bounds?
                </h3>
                <p className="text-xs text-text-muted font-sans">
                  Use the constraints above to rule out exponential or quadratic approaches.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dueChoices.map((pat) => {
                  const isPicked = selectedPatternGuess === pat.slug;
                  const isCorrect = pat.slug === currentDue.pattern;
                  let cls =
                    'bg-[#111111] hover:bg-[#181818] border-[#262626] text-text-primary';
                  if (selectedPatternGuess !== null) {
                    if (isCorrect) {
                      cls = 'bg-[#062817] border-[#059669] text-[#34d399]';
                    } else if (isPicked) {
                      cls = 'bg-[#2d060a] border-[#dc2626] text-[#f87171]';
                    } else {
                      cls = 'bg-[#0d0d0d] border-[#1c1c1c] text-text-dim';
                    }
                  }

                  return (
                    <button
                      key={pat.slug}
                      type="button"
                      disabled={selectedPatternGuess !== null}
                      onClick={() => setSelectedPatternGuess(pat.slug)}
                      className={`p-3.5 rounded-xl border text-left transition-all space-y-1 ${cls}`}
                    >
                      <div className="font-sans font-semibold text-sm flex items-center justify-between">
                        <span>{pat.name}</span>
                        {selectedPatternGuess !== null && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#34d399]" />
                        )}
                        {selectedPatternGuess !== null && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-[#f87171]" />
                        )}
                      </div>
                      <p className="text-xs opacity-80 line-clamp-1">{pat.description}</p>
                    </button>
                  );
                })}
              </div>

              {selectedPatternGuess !== null && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1f1f1f]">
                  <div className="text-xs sm:text-sm font-sans">
                    {selectedPatternGuess === currentDue.pattern ? (
                      <span className="text-[#34d399] font-medium">
                        Correct! Invariant: {currentDue.optimal.patternInvariant}
                      </span>
                    ) : (
                      <span className="text-[#fbbf24]">
                        Target pattern is <strong>{currentDue.category}</strong> —{' '}
                        {currentDue.optimal.patternInvariant}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDueStage(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0070f3] hover:bg-[#0060df] text-white text-xs font-mono font-medium"
                  >
                    <span>Next: Faded Crux Recall</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STAGE 2: Faded Crux-Line Recall */}
          {dueStage === 2 && (
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white font-sans">
                    2. Recall the missing crux lines ({dueCruxLines.length} lines masked)
                  </h3>
                  <p className="text-xs text-text-muted font-sans">
                    Mentally generate or type the invariant/transition before clicking each masked line.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealedCruxLines(dueCruxLines)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1f1f1f] text-xs font-mono text-accent-amber border border-[#2a2a2a]"
                >
                  Reveal All Crux Lines
                </button>
              </div>

              <input
                type="text"
                value={recallScratch}
                onChange={(e) => setRecallScratch(e.target.value)}
                placeholder="Optional scratchpad: type the key condition or recurrence from memory..."
                className="w-full px-3 py-2 rounded-lg bg-[#050505] border border-[#222222] text-xs font-mono text-white placeholder:text-text-dim focus:outline-none focus:border-accent-cyan"
              />

              <CodeBlock
                code={dueCode}
                language={dueLang}
                fadedLines={dueCruxLines}
                revealedFadedLines={revealedCruxLines}
                onToggleFadedLine={(lineNum) =>
                  setRevealedCruxLines((prev) =>
                    prev.includes(lineNum) ? prev : [...prev, lineNum]
                  )
                }
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDueStage(3)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent-emerald text-black text-xs font-mono font-semibold hover:bg-emerald-400"
                >
                  <span>Check Delta, Pitfall & Grade</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3: Anchor/Delta, Complexity, Pitfalls & SM-2 Grading */}
          {dueStage === 3 && (
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1f1f1f]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent-cyan" />
                  <span className="text-sm font-semibold text-white">
                    #{currentDue.id} {currentDue.title} · {currentDue.category}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-accent-cyan">{currentDue.optimal.complexity.time}</span>
                  <span className="text-text-dim">/</span>
                  <span className="text-accent-purple">{currentDue.optimal.complexity.space}</span>
                </div>
              </div>

              {/* Schema Anchor / Delta Callout */}
              {currentDue.schemaRole === 'anchor' ? (
                <div className="p-3.5 rounded-xl bg-[#0e1726] border border-[#1e3a5f] flex items-start gap-2.5 text-xs sm:text-sm">
                  <Anchor className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan block">
                      Canonical Anchor Schema
                    </span>
                    <p className="text-text-secondary mt-0.5">{currentDue.optimal.patternInvariant}</p>
                  </div>
                </div>
              ) : anchorForCurrent && currentDue.deltaNote ? (
                <div className="p-3.5 rounded-xl bg-[#101914] border border-[#1c3b2a] flex items-start gap-2.5 text-xs sm:text-sm">
                  <GitBranch className="w-4 h-4 text-accent-emerald shrink-0 mt-0.5" />
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-accent-emerald block">
                      1-Line Delta from Anchor #{anchorForCurrent.id} ({anchorForCurrent.title})
                    </span>
                    <p className="text-text-primary mt-0.5">{currentDue.deltaNote}</p>
                  </div>
                </div>
              ) : null}

              {/* Pitfalls */}
              {currentDue.pitfalls && currentDue.pitfalls.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#0d0d0d] border border-[#222222] space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#34d399]">
                    Edge Cases & Pitfalls
                  </span>
                  <ul className="list-disc list-outside pl-4 space-y-1 text-xs sm:text-sm text-text-secondary">
                    {currentDue.pitfalls.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Deep-dive links */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <a
                  href={getUrl(`/problem/${currentDue.id}/`)}
                  className="px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-text-primary border border-[#262626]"
                >
                  Open Step Visualizer →
                </a>
                <a
                  href={`https://leetcode.com/problems/${currentDue.slug}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-text-muted hover:text-white border border-[#262626]"
                >
                  <span>Code on LeetCode</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Spaced Repetition Grading */}
              <div className="pt-3 border-t border-[#1f1f1f] space-y-2">
                <span className="text-xs font-mono text-text-muted block">
                  Grade your recall to schedule the next spaced review:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
                  {(
                    [
                      { grade: 'again', label: 'Again', sub: 'Missed / Blank', cls: 'bg-[#2d060a] hover:bg-[#3f0a10] text-[#f87171] border-[#dc2626]/40' },
                      { grade: 'hard', label: 'Hard', sub: 'Slow / Shaky', cls: 'bg-[#2a1b04] hover:bg-[#3a2506] text-[#fbbf24] border-[#d97706]/40' },
                      { grade: 'good', label: 'Good', sub: 'Solid Recall', cls: 'bg-[#0b1f33] hover:bg-[#102c49] text-accent-cyan border-[#0284c7]/40' },
                      { grade: 'easy', label: 'Easy', sub: 'Instant / Cold', cls: 'bg-[#062817] hover:bg-[#093a22] text-[#34d399] border-[#059669]/40' },
                    ] as const
                  ).map((item) => {
                    const days = ProgressStore.getNextIntervalPreview(currentDue.id, item.grade);
                    return (
                      <button
                        key={item.grade}
                        type="button"
                        onClick={() => handleGradeDue(item.grade)}
                        className={`p-3 rounded-xl border text-left transition-colors ${item.cls}`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{item.label}</span>
                          <span>{days}d</span>
                        </div>
                        <span className="text-[10px] opacity-80 block mt-0.5 font-sans">
                          {item.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 2: 5-MINUTE PATTERN & CONSTRAINT SPRINT                      */}
      {/* ================================================================= */}
      {mode === 'sprint' && (
        <div className="space-y-4">
          {sprintIdx < sprintDeck.length && currentSprint ? (
            <div className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1f1f1f]">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-accent-amber font-semibold">
                    Sprint {sprintIdx + 1} / {sprintDeck.length}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border ${
                      sprintSecLeft <= 8
                        ? 'bg-[#2d060a] text-[#f87171] border-[#dc2626]/40 animate-pulse'
                        : 'bg-[#141414] text-white border-[#262626]'
                    }`}
                  >
                    {sprintSecLeft}s left
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSprintRunning((r) => !r)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#141414] text-xs font-mono text-text-secondary border border-[#262626]"
                  >
                    {sprintRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{sprintRunning ? 'Pause' : 'Start Timer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={startNewSprint}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#141414] text-xs font-mono text-text-muted hover:text-white border border-[#262626]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-bold text-white">
                  {hideTitle ? `Sprint Problem #${sprintIdx + 1}` : `#${currentSprint.id} ${currentSprint.title}`}
                </h2>
                <p className="text-sm text-text-secondary leading-relaxed max-w-4xl">
                  {currentSprint.statement}
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentSprint.constraints.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded bg-[#111111] border border-[#242424] text-[11px] font-mono text-accent-amber"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pick Pattern + Pick Complexity */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <span className="text-xs font-mono text-text-muted uppercase">1. Pattern</span>
                  <div className="grid grid-cols-1 gap-2">
                    {sprintPatternChoices.map((pat) => (
                      <button
                        key={pat.slug}
                        type="button"
                        onClick={() => setSprintPatternPick(pat.slug)}
                        className={`px-3 py-2 rounded-lg border text-left text-xs font-sans transition-colors ${
                          sprintPatternPick === pat.slug
                            ? 'bg-[#112240] text-accent-cyan border-accent-cyan'
                            : 'bg-[#121212] hover:bg-[#1a1a1a] text-text-secondary border-[#262626]'
                        }`}
                      >
                        {pat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono text-text-muted uppercase">
                    2. Optimal Time Complexity
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {sprintTimeChoices.map((tc) => (
                      <button
                        key={tc}
                        type="button"
                        onClick={() => setSprintTimePick(tc)}
                        className={`px-3 py-2 rounded-lg border text-xs font-mono transition-colors ${
                          sprintTimePick === tc
                            ? 'bg-[#0e1726] text-accent-cyan border-accent-cyan'
                            : 'bg-[#121212] hover:bg-[#1a1a1a] text-text-secondary border-[#262626]'
                        }`}
                      >
                        {tc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleAdvanceSprintCard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0070f3] hover:bg-[#0060df] text-white text-xs font-mono font-medium"
                >
                  <span>Lock In & Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Sprint Summary Scorecard */
            <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Sprint Complete</h2>
                  <p className="text-xs text-text-muted font-mono mt-0.5">
                    Pattern Accuracy:{' '}
                    <span className="text-accent-emerald font-semibold">
                      {sprintResults.filter((r) => r.patternOk).length}/{sprintResults.length}
                    </span>{' '}
                    · Complexity Accuracy:{' '}
                    <span className="text-accent-cyan font-semibold">
                      {sprintResults.filter((r) => r.timeOk).length}/{sprintResults.length}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startNewSprint}
                  className="px-4 py-2 rounded-lg bg-[#0070f3] hover:bg-[#0060df] text-white text-xs font-mono"
                >
                  Run Another 10-Card Sprint
                </button>
              </div>

              <div className="divide-y divide-[#1a1a1a] border border-[#222222] rounded-xl overflow-hidden">
                {sprintResults.map((r) => (
                  <div
                    key={r.problem.id}
                    className="p-3 bg-[#080808] flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <a
                        href={getUrl(`/problem/${r.problem.id}/`)}
                        className="font-semibold text-white hover:underline"
                      >
                        #{r.problem.id} {r.problem.title}
                      </a>
                      <div className="text-[11px] font-mono text-text-muted">
                        Pattern: <span className="text-accent-cyan">{r.problem.category}</span> ·{' '}
                        Time: <span className="text-accent-purple">{r.problem.optimal.complexity.time}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className={r.patternOk ? 'text-[#34d399]' : 'text-[#f87171]'}>
                        {r.patternOk ? 'Pattern ✓' : 'Pattern ✗'}
                      </span>
                      <span className={r.timeOk ? 'text-[#34d399]' : 'text-[#fbbf24]'}>
                        {r.timeOk ? 'Big-O ✓' : 'Big-O ✗'}
                      </span>
                      {(!r.patternOk || !r.timeOk) && (
                        <button
                          type="button"
                          onClick={() => ProgressStore.recordReview(r.problem.id, 'again')}
                          className="px-2 py-1 rounded bg-[#2a1b04] text-[#fbbf24] border border-[#d97706]/40"
                        >
                          Queue Review
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 3: 25-MIN TIMED INTERVIEW MOCK PAIR                          */}
      {/* ================================================================= */}
      {mode === 'mock' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#0a0a0a] border border-[#262626]">
            <div className="flex items-center gap-3">
              <span className="text-lg font-mono font-bold text-white">
                {formatMmSs(mockSeconds)}
              </span>
              <span className="text-xs text-text-muted font-sans">
                2 interleaved Medium/Hard problems · Verbalize invariant before coding
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setMockRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0070f3] hover:bg-[#0060df] text-white"
              >
                {mockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{mockRunning ? 'Pause Clock' : 'Start 25m Mock'}</span>
              </button>
              <button
                type="button"
                onClick={startNewMock}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1e1e1e] text-text-secondary border border-[#262626]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Pair</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockPair.map((prob, idx) => {
              const showSol = Boolean(mockRevealedSolution[prob.id]);
              const solCode =
                lang === 'python' && prob.optimal.pythonCode
                  ? prob.optimal.pythonCode
                  : prob.optimal.code;
              const solLang: CodeLanguage =
                lang === 'python' && prob.optimal.pythonCode ? 'python' : 'typescript';

              return (
                <div
                  key={prob.id}
                  className="p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">
                        Mock Q{idx + 1}: {hideTitle ? 'Unlabeled Problem' : `#${prob.id} ${prob.title}`}
                      </h3>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#141414] border border-[#262626] text-text-muted">
                        {prob.difficulty}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                      {prob.statement}
                    </p>

                    {prob.examples[0] && (
                      <div className="p-3 rounded-lg bg-[#060606] border border-[#1a1a1a] text-xs font-mono space-y-1">
                        <div>
                          <span className="text-text-muted">Input: </span>
                          <span className="text-text-primary">{prob.examples[0].input}</span>
                        </div>
                        <div>
                          <span className="text-text-muted">Output: </span>
                          <span className="text-accent-emerald">{prob.examples[0].output}</span>
                        </div>
                      </div>
                    )}

                    {/* Out-loud interview rubric */}
                    <div className="p-3 rounded-xl bg-[#0d0d0d] border border-[#1f1f1f] space-y-1.5 text-xs">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan block">
                        Out-Loud Interview Steps
                      </span>
                      {[
                        '1. Stated brute-force approach & bottleneck',
                        '2. Named optimal invariant & Big-O before coding',
                        '3. Dry-ran edge cases before final check',
                      ].map((stepLabel, sIdx) => {
                        const key = `${prob.id}-${sIdx}`;
                        return (
                          <label
                            key={key}
                            className="flex items-center gap-2 text-text-secondary cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(mockChecks[key])}
                              onChange={(e) =>
                                setMockChecks((prev) => ({ ...prev, [key]: e.target.checked }))
                              }
                              className="rounded border-[#383838] bg-[#141414]"
                            />
                            <span>{stepLabel}</span>
                          </label>
                        );
                      })}
                    </div>

                    {showSol && (
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-mono text-accent-cyan">
                          {prob.category} · {prob.optimal.complexity.time} /{' '}
                          {prob.optimal.complexity.space}
                        </div>
                        <CodeBlock code={solCode} language={solLang} />
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#1a1a1a] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMockRevealedSolution((prev) => ({
                            ...prev,
                            [prob.id]: !prev[prob.id],
                          }))
                        }
                        className="px-2.5 py-1.5 rounded bg-[#141414] hover:bg-[#1f1f1f] text-text-primary border border-[#262626]"
                      >
                        {showSol ? 'Hide Solution' : 'Reveal Solution'}
                      </button>
                      <a
                        href={`https://leetcode.com/problems/${prob.slug}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#141414] hover:bg-[#1f1f1f] text-text-muted hover:text-white border border-[#262626]"
                      >
                        <span>LeetCode</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => ProgressStore.recordReview(prob.id, 'again')}
                        className="px-2 py-1 rounded bg-[#2d060a] text-[#f87171] border border-[#dc2626]/40"
                      >
                        Again
                      </button>
                      <button
                        type="button"
                        onClick={() => ProgressStore.recordReview(prob.id, 'good')}
                        className="px-2 py-1 rounded bg-[#062817] text-[#34d399] border border-[#059669]/40"
                      >
                        Good
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
