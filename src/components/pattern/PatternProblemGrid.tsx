import { useState, useEffect } from 'react';
import { Check, RotateCcw, Bookmark, ExternalLink, Anchor, GitBranch } from 'lucide-react';
import type { LeetCodeProblem } from '../../types/problem';
import { ProgressStore, type ConfidenceLevel } from '../../utils/progress';
import { getUrl } from '../../utils/url';

interface PatternProblemGridProps {
  problems: LeetCodeProblem[];
  patternName: string;
}

export default function PatternProblemGrid({ problems, patternName }: PatternProblemGridProps) {
  const [solvedSet, setSolvedSet] = useState<Set<number>>(new Set());
  const [reviewSet, setReviewSet] = useState<Set<number>>(new Set());
  const [bookmarkedSet, setBookmarkedSet] = useState<Set<number>>(new Set());

  useEffect(() => {
    const sync = () => {
      setSolvedSet(new Set(ProgressStore.getSolvedIds()));
      setReviewSet(new Set(ProgressStore.getNeedsReviewIds()));
      setBookmarkedSet(new Set(ProgressStore.getBookmarkedIds()));
    };
    sync();
    return ProgressStore.subscribe(sync);
  }, []);

  const solvedInPattern = problems.filter((p) => solvedSet.has(p.id)).length;
  const reviewInPattern = problems.filter((p) => reviewSet.has(p.id)).length;

  const getDifficultyClass = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-[#34d399] bg-[#062817] border-[#059669]/30';
      case 'Medium':
        return 'text-[#fbbf24] bg-[#2a1b04] border-[#d97706]/30';
      case 'Hard':
        return 'text-[#f87171] bg-[#2d060a] border-[#dc2626]/30';
      default:
        return 'text-text-muted bg-[#141414] border-[#262626]';
    }
  };

  const handleCycleConfidence = (id: number) => {
    const current: ConfidenceLevel = ProgressStore.getConfidence(id);
    const next: ConfidenceLevel =
      current === 'unseen' ? 'review' : current === 'review' ? 'confident' : 'unseen';
    ProgressStore.setConfidence(id, next);
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#262626]">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white font-sans">
            {patternName} Problem Set
          </h2>
          <p className="text-xs text-text-muted font-sans mt-0.5">
            Track recall confidence or open any problem for its interactive trace.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="text-accent-emerald">{solvedInPattern}/{problems.length} Confident</span>
          {reviewInPattern > 0 && (
            <>
              <span className="text-text-dim">•</span>
              <span className="text-accent-amber">{reviewInPattern} Review</span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {problems.map((prob) => {
          const isSolved = solvedSet.has(prob.id);
          const isReview = reviewSet.has(prob.id);
          const isBookmarked = bookmarkedSet.has(prob.id);

          return (
            <div
              key={prob.id}
              className="group p-4 sm:p-5 rounded-xl bg-[#0a0a0a] border border-[#262626] hover:border-[#3f3f46] transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-text-muted">#{prob.id}</span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border ${getDifficultyClass(
                        prob.difficulty
                      )}`}
                    >
                      {prob.difficulty}
                    </span>
                    {prob.schemaRole === 'anchor' ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#0e1726] text-accent-cyan border border-accent-cyan/30">
                        <Anchor className="w-2.5 h-2.5" />
                        <span>Anchor</span>
                      </span>
                    ) : prob.anchorId ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#111914] text-accent-emerald border border-accent-emerald/30">
                        <GitBranch className="w-2.5 h-2.5" />
                        <span>Δ #{prob.anchorId}</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Quick Revision Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCycleConfidence(prob.id)}
                      title={
                        isSolved
                          ? 'Confident — click to reset'
                          : isReview
                          ? 'Needs Review — click to mark confident'
                          : 'Click to flag Needs Review (2nd click = Confident)'
                      }
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                        isSolved
                          ? 'bg-[#062817] text-[#34d399] border-[#059669]/40'
                          : isReview
                          ? 'bg-[#2a1b04] text-[#fbbf24] border-[#d97706]/40'
                          : 'bg-[#121212] text-text-muted hover:text-white border-[#262626]'
                      }`}
                    >
                      {isReview ? (
                        <>
                          <RotateCcw className="w-3 h-3" />
                          <span>Review</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" />
                          <span>{isSolved ? 'Confident' : 'Mark'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => ProgressStore.toggleBookmarked(prob.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                      className={`p-1.5 rounded-md border transition-colors ${
                        isBookmarked
                          ? 'bg-[#2a1b04] text-[#fbbf24] border-[#d97706]/40'
                          : 'bg-[#121212] text-text-muted hover:text-white border-[#262626]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#fbbf24]' : ''}`} />
                    </button>
                  </div>
                </div>

                <a href={getUrl(`/problem/${prob.id}/`)} className="block space-y-1.5">
                  <h3 className="text-base font-semibold text-white group-hover:text-accent-cyan transition-colors">
                    {prob.title}
                  </h3>
                  {prob.deltaNote ? (
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent-emerald mr-1.5">
                        Delta from #{prob.anchorId}:
                      </span>
                      {prob.deltaNote}
                    </p>
                  ) : (
                    <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan/80 mr-1.5">
                        Key Trigger:
                      </span>
                      {prob.optimal.patternInvariant}
                    </p>
                  )}
                </a>
              </div>

              <div className="pt-3 border-t border-[#1a1a1a] flex items-center justify-between gap-2 text-xs font-mono">
                <div className="flex items-center gap-2 text-text-muted">
                  <span>
                    Time <span className="text-accent-cyan">{prob.optimal.complexity.time}</span>
                  </span>
                  <span className="text-text-dim">•</span>
                  <span>
                    Space <span className="text-accent-purple">{prob.optimal.complexity.space}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://leetcode.com/problems/${prob.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#121212] hover:bg-[#1a1a1a] text-text-muted hover:text-white border border-[#262626] transition-colors text-[11px]"
                    title={`Open ${prob.title} on LeetCode`}
                  >
                    <span>LC</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={getUrl(`/problem/${prob.id}/`)}
                    className="inline-flex items-center gap-1 text-accent-emerald hover:underline font-medium"
                  >
                    <span>Revise</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
