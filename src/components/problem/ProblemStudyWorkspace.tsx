import { useState, useEffect, useCallback, useMemo } from 'react';
import { Eye, EyeOff, Brain, CheckCircle2, XCircle } from 'lucide-react';
import type { LeetCodeProblem } from '../../types/problem';
import type { VisualizerStep } from '../../types/visualizer';
import { PATTERNS } from '../../data/patterns';
import { ProgressStore, type ReviewGrade } from '../../utils/progress';
import { buildPatternChoices } from '../../utils/study/crux';
import VisualizerEngine from '../visualizer/VisualizerEngine';
import SolutionTabs from './SolutionTabs';

interface ProblemStudyWorkspaceProps {
  problem: LeetCodeProblem;
}

export default function ProblemStudyWorkspace({ problem }: ProblemStudyWorkspaceProps) {
  const [recallMode, setRecallMode] = useState(false);
  const [revealed, setRevealed] = useState(true);
  const [patternGuess, setPatternGuess] = useState<string | null>(null);
  const [gradedFlash, setGradedFlash] = useState<string | null>(null);
  const [highlightedLines, setHighlightedLines] = useState<number | number[] | undefined>(
    undefined
  );

  const patternChoices = useMemo(
    () => buildPatternChoices(problem, PATTERNS),
    [problem]
  );

  useEffect(() => {
    const savedRecall = ProgressStore.getRecallMode();
    setRecallMode(savedRecall);
    setRevealed(!savedRecall);
    setPatternGuess(null);
    setGradedFlash(null);
  }, [problem.id]);

  const handleToggleRecallMode = () => {
    const next = !recallMode;
    setRecallMode(next);
    setRevealed(!next);
    setPatternGuess(null);
    ProgressStore.setRecallMode(next);
  };

  const handleStepChange = useCallback((step: VisualizerStep) => {
    setHighlightedLines(step.codeLineHighlight);
  }, []);

  const handleGrade = (grade: ReviewGrade) => {
    const wasConfident = ProgressStore.getConfidence(problem.id) === 'confident';
    const missedPattern = patternGuess !== null && patternGuess !== problem.pattern;
    const meta = ProgressStore.recordReview(problem.id, grade, wasConfident && missedPattern);
    setGradedFlash(`Scheduled next review in ${meta.intervalDays ?? 1} day(s)`);
    setTimeout(() => setGradedFlash(null), 2500);
  };

  return (
    <section className="space-y-4">
      {/* Workspace Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#0a0a0a] border border-[#222222]">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-accent-cyan" />
          <h2 className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-wider text-text-primary">
            Execution Trace & Code Workspace
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRecallMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              recallMode
                ? 'bg-[#1a1204] text-[#fbbf24] border-[#d97706]/40'
                : 'bg-[#121212] hover:bg-[#1a1a1a] text-text-secondary hover:text-white border-[#262626]'
            }`}
            title="Hide trace & solution until you diagnose the pattern and recall the crux"
          >
            {recallMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{recallMode ? 'Blind Recall: ON' : 'Blind Recall: OFF'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Blind Recall Gate vs Side-by-Side Workspace */}
      {!revealed ? (
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0a0a0a] border border-[#262626] space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#112240] border border-accent-cyan/30 text-accent-cyan flex items-center justify-center shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-white font-sans">
                Active Recall Check (Before Revealing Solution)
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary font-sans mt-0.5">
                1. Pick the matching pattern from the constraints above · 2. Mentally state the invariant & Big-O · 3. Reveal to verify.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {patternChoices.map((pat) => {
              const isPicked = patternGuess === pat.slug;
              const isCorrect = pat.slug === problem.pattern;
              let cls = 'bg-[#111111] hover:bg-[#181818] border-[#262626] text-text-primary';
              if (patternGuess !== null) {
                if (isCorrect) cls = 'bg-[#062817] border-[#059669] text-[#34d399]';
                else if (isPicked) cls = 'bg-[#2d060a] border-[#dc2626] text-[#f87171]';
                else cls = 'bg-[#0d0d0d] border-[#1c1c1c] text-text-dim';
              }
              return (
                <button
                  key={pat.slug}
                  type="button"
                  disabled={patternGuess !== null}
                  onClick={() => setPatternGuess(pat.slug)}
                  className={`p-3 rounded-xl border text-left transition-colors flex items-center justify-between text-xs sm:text-sm ${cls}`}
                >
                  <span className="font-medium">{pat.name}</span>
                  {patternGuess !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#34d399]" />
                  )}
                  {patternGuess !== null && isPicked && !isCorrect && (
                    <XCircle className="w-4 h-4 text-[#f87171]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-text-muted font-mono">
              {patternGuess === null
                ? 'Select a pattern guess or reveal directly'
                : patternGuess === problem.pattern
                ? 'Pattern matched! Ready to verify crux lines.'
                : `Target pattern: ${problem.category}`}
            </span>

            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-cyan hover:bg-sky-300 text-black font-mono text-xs font-semibold transition-colors shadow-lg"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Trace & Solution</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-5 items-start">
            {/* Left Column: Interactive Step Visualizer */}
            <div className="min-w-0">
              <VisualizerEngine problem={problem} onStepChange={handleStepChange} />
            </div>

            {/* Right Column: Syntax-Highlighted Code & Faded Recall */}
            <div className="min-w-0">
              <SolutionTabs
                optimal={problem.optimal}
                bruteForce={problem.bruteForce}
                highlightedLines={highlightedLines}
              />
            </div>
          </div>

          {/* SM-2 Spaced Repetition Grading Bar */}
          <div className="p-4 rounded-xl bg-[#0a0a0a] border border-[#222222] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-mono font-semibold text-white block">
                Spaced Review Grade
              </span>
              <span className="text-[11px] text-text-muted font-sans">
                {gradedFlash || 'Schedule when this problem returns in your Daily Due Queue:'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              {(
                [
                  { grade: 'again', label: 'Again', cls: 'bg-[#2d060a] hover:bg-[#3f0a10] text-[#f87171] border-[#dc2626]/40' },
                  { grade: 'hard', label: 'Hard', cls: 'bg-[#2a1b04] hover:bg-[#3a2506] text-[#fbbf24] border-[#d97706]/40' },
                  { grade: 'good', label: 'Good', cls: 'bg-[#0b1f33] hover:bg-[#102c49] text-accent-cyan border-[#0284c7]/40' },
                  { grade: 'easy', label: 'Easy', cls: 'bg-[#062817] hover:bg-[#093a22] text-[#34d399] border-[#059669]/40' },
                ] as const
              ).map((item) => {
                const days = ProgressStore.getNextIntervalPreview(problem.id, item.grade);
                return (
                  <button
                    key={item.grade}
                    type="button"
                    onClick={() => handleGrade(item.grade)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors ${item.cls}`}
                  >
                    {item.label} <span className="opacity-75">({days}d)</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
