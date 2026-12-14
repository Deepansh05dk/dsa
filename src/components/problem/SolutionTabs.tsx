import { useState, useEffect, useMemo } from 'react';
import { Sparkles, Zap, Copy, Check, Info, HelpCircle } from 'lucide-react';
import type { ApproachInfo, OptimalApproachInfo } from '../../types/problem';
import { ProgressStore, type CodeLanguage } from '../../utils/progress';
import { extractCruxLines } from '../../utils/study/crux';
import CodeBlock from '../ui/CodeBlock';

interface SolutionTabsProps {
  optimal: OptimalApproachInfo;
  bruteForce: ApproachInfo;
  highlightedLines?: number | number[];
}

export default function SolutionTabs({
  optimal,
  bruteForce,
  highlightedLines,
}: SolutionTabsProps) {
  const [activeTab, setActiveTab] = useState<'optimal' | 'brute-force'>('optimal');
  const [language, setLanguage] = useState<CodeLanguage>('typescript');
  const [fadedRecall, setFadedRecall] = useState(false);
  const [revealedCruxLines, setRevealedCruxLines] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

  const currentApproach = activeTab === 'optimal' ? optimal : bruteForce;
  const hasPython = Boolean(currentApproach.pythonCode);

  useEffect(() => {
    if (hasPython) {
      setLanguage(ProgressStore.getPreferredLanguage());
    } else {
      setLanguage('typescript');
    }
    return ProgressStore.subscribe(() => {
      if (hasPython) {
        setLanguage(ProgressStore.getPreferredLanguage());
      }
    });
  }, [hasPython]);

  const effectiveLanguage: CodeLanguage =
    hasPython && language === 'python' ? 'python' : 'typescript';
  const activeCode =
    effectiveLanguage === 'python' && currentApproach.pythonCode
      ? currentApproach.pythonCode
      : currentApproach.code;

  const handleLanguageSwitch = (lang: CodeLanguage) => {
    setLanguage(lang);
    setRevealedCruxLines([]);
    ProgressStore.setPreferredLanguage(lang);
  };

  const cruxLines = useMemo(
    () => (fadedRecall ? extractCruxLines(activeCode, effectiveLanguage, 3) : []),
    [fadedRecall, activeCode, effectiveLanguage]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Trace line numbers map to the TypeScript optimal code
  const activeHighlightedLines =
    activeTab === 'optimal' && effectiveLanguage === 'typescript'
      ? highlightedLines
      : undefined;

  return (
    <div className="flex flex-col bg-[#0a0a0a] border border-[#262626] rounded-xl overflow-hidden">
      {/* Tab Switcher Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#262626] bg-[#0d0d0d]">
        <div className="inline-flex p-1 rounded-lg bg-[#141414] border border-[#262626]">
          <button
            type="button"
            onClick={() => setActiveTab('optimal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'optimal'
                ? 'bg-[#222222] text-[#ededed] shadow-sm border border-[#383838]'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-accent-emerald" />
            <span>Optimal Approach</span>
            <span className="hidden sm:inline text-[10px] font-mono px-1.5 rounded bg-[#062817] text-[#34d399] border border-[#059669]/30">
              Recommended
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('brute-force')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'brute-force'
                ? 'bg-[#222222] text-[#ededed] shadow-sm border border-[#383838]'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-accent-amber" />
            <span>Brute Force Baseline</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFadedRecall((v) => !v);
              setRevealedCruxLines([]);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
              fadedRecall
                ? 'bg-[#2a1b04] text-[#fbbf24] border-[#d97706]/50'
                : 'bg-[#141414] hover:bg-[#1a1a1a] text-text-muted hover:text-white border-[#262626]'
            }`}
            title="Blank out the 2-3 core invariant lines so you actively recall them"
          >
            <HelpCircle className="w-3 h-3" />
            <span>{fadedRecall ? 'Faded Recall: ON' : 'Faded Recall'}</span>
          </button>

          {hasPython && (
            <div className="inline-flex p-0.5 rounded-lg bg-[#141414] border border-[#262626] text-[11px] font-mono">
              <button
                type="button"
                onClick={() => handleLanguageSwitch('python')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  effectiveLanguage === 'python'
                    ? 'bg-[#222222] text-white font-semibold'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                Python
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('typescript')}
                className={`px-2 py-1 rounded-md transition-colors ${
                  effectiveLanguage === 'typescript'
                    ? 'bg-[#222222] text-white font-semibold'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                TS
              </button>
            </div>
          )}

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-text-muted hover:text-text-primary hover:bg-[#1a1a1a] rounded border border-[#262626] transition-colors"
            title="Copy code to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="font-mono text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Tab Content (No inner scroll trap!) */}
      <div className="p-4 space-y-4">
        {/* Title & Complexities */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1f1f1f]">
          <h3 className="text-sm sm:text-base font-semibold text-white font-sans">
            {currentApproach.name}
          </h3>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111111] border border-[#262626] text-text-primary">
              <span className="text-text-muted">Time:</span>
              <span className="text-accent-cyan font-semibold">{currentApproach.complexity.time}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111111] border border-[#262626] text-text-primary">
              <span className="text-text-muted">Space:</span>
              <span className="text-accent-purple font-semibold">{currentApproach.complexity.space}</span>
            </span>
          </div>
        </div>

        {/* Code Snippet First for Fast Revision */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-text-muted font-mono">
            <span>
              {effectiveLanguage === 'python' ? 'Python Solution' : 'TypeScript Solution'}
            </span>
            {activeTab === 'optimal' && highlightedLines !== undefined && effectiveLanguage === 'python' && (
              <span className="text-[11px] text-text-dim">
                Switch to TS to highlight active trace line
              </span>
            )}
          </div>
          <CodeBlock
            code={activeCode}
            language={effectiveLanguage}
            highlightedLines={activeHighlightedLines}
            fadedLines={cruxLines}
            revealedFadedLines={revealedCruxLines}
            onToggleFadedLine={(lineNum) =>
              setRevealedCruxLines((prev) =>
                prev.includes(lineNum) ? prev : [...prev, lineNum]
              )
            }
          />
        </div>

        {/* Concise Approach Logic */}
        <div className="space-y-1.5">
          <h4 className="text-[11px] font-mono font-medium text-text-muted uppercase tracking-wider">
            Approach Logic
          </h4>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-sans max-w-prose">
            {currentApproach.explanation}
          </p>
        </div>

        {/* Optimal Justification Callout */}
        {activeTab === 'optimal' && (
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <div className="p-3.5 rounded-lg bg-[#0e1726] border border-[#1e293b] text-xs sm:text-sm space-y-1.5">
              <div className="flex items-center gap-2 text-accent-cyan font-medium font-sans text-xs">
                <Sparkles className="w-4 h-4 flex-shrink-0" />
                <span>Core Pattern Invariant</span>
              </div>
              <p className="text-text-secondary leading-relaxed pl-6">{optimal.patternInvariant}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-[#07130b] border border-[#0d3b1f] text-xs sm:text-sm space-y-1.5">
              <div className="flex items-center gap-2 text-[#34d399] font-medium font-sans text-xs">
                <Info className="w-4 h-4 flex-shrink-0" />
                <span>Why Optimal is Preferred</span>
              </div>
              <p className="text-text-secondary leading-relaxed pl-6">{optimal.whyOptimalIsPreferred}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
