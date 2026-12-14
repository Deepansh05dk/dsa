import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Circle,
} from 'lucide-react';
import { ProgressStore, type ConfidenceLevel } from '../../utils/progress';

interface ProblemActionsProps {
  problemId: number;
  problemSlug?: string;
}

export default function ProblemActions({ problemId, problemSlug }: ProblemActionsProps) {
  const [confidence, setConfidence] = useState<ConfidenceLevel>('unseen');
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const sync = () => {
      setConfidence(ProgressStore.getConfidence(problemId));
      setIsBookmarked(ProgressStore.isBookmarked(problemId));
    };
    sync();

    return ProgressStore.subscribe(sync);
  }, [problemId]);

  const handleSetConfidence = (level: ConfidenceLevel) => {
    ProgressStore.setConfidence(problemId, level);
    setConfidence(level);
  };

  const handleToggleBookmark = () => {
    const updated = ProgressStore.toggleBookmarked(problemId);
    setIsBookmarked(updated);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Confidence / Revision State Segmented Control */}
      <div
        className="inline-flex p-0.5 rounded-lg bg-[#0d0d0d] border border-[#262626] text-xs font-sans"
        role="group"
        aria-label="Revision confidence"
      >
        <button
          type="button"
          onClick={() => handleSetConfidence('unseen')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
            confidence === 'unseen'
              ? 'bg-[#1f1f1f] text-white font-medium'
              : 'text-text-muted hover:text-white'
          }`}
          title="Mark as Unseen"
        >
          <Circle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Unseen</span>
        </button>

        <button
          type="button"
          onClick={() => handleSetConfidence('review')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
            confidence === 'review'
              ? 'bg-[#2a1b04] text-[#fbbf24] border border-[#d97706]/40 font-medium'
              : 'text-text-muted hover:text-[#fbbf24]'
          }`}
          title="Flag as Needs Review"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Needs Review</span>
        </button>

        <button
          type="button"
          onClick={() => handleSetConfidence('confident')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors ${
            confidence === 'confident'
              ? 'bg-[#062817] text-[#34d399] border border-[#059669]/40 font-medium'
              : 'text-text-muted hover:text-[#34d399]'
          }`}
          title="Mark as Confident / Solved"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Confident</span>
        </button>
      </div>

      {/* Bookmark Button */}
      <button
        type="button"
        onClick={handleToggleBookmark}
        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all border ${
          isBookmarked
            ? 'bg-[#2a1b04] text-[#fbbf24] border-[#d97706]/50'
            : 'bg-[#111111] hover:bg-[#1a1a1a] text-text-secondary hover:text-white border-[#262626]'
        }`}
      >
        {isBookmarked ? (
          <>
            <BookmarkCheck className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Saved</span>
          </>
        ) : (
          <>
            <Bookmark className="w-3.5 h-3.5 text-text-muted" />
            <span>Save</span>
          </>
        )}
      </button>

      {/* Open on LeetCode Link */}
      {problemSlug && (
        <a
          href={`https://leetcode.com/problems/${problemSlug}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-[#111111] hover:bg-[#1a1a1a] text-text-secondary hover:text-white border border-[#262626] transition-colors"
          title="Practice by hand on LeetCode"
        >
          <span>LeetCode</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}
