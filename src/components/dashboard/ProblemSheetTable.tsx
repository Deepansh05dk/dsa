import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Check,
  Bookmark,
  RotateCcw,
  StickyNote,
  ExternalLink,
  Anchor,
} from 'lucide-react';
import type { LeetCodeProblem } from '../../types/problem';
import { PATTERNS } from '../../data/patterns';
import { ProgressStore, type ConfidenceLevel } from '../../utils/progress';
import { getUrl } from '../../utils/url';

interface ProblemSheetTableProps {
  problems: LeetCodeProblem[];
}

type StatusFilter = 'All' | 'Due' | 'Unsolved' | 'Needs Review' | 'Solved' | 'Bookmarked';

export default function ProblemSheetTable({ problems }: ProblemSheetTableProps) {
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedPattern, setSelectedPattern] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('All');
  const [anchorsOnly, setAnchorsOnly] = useState(false);
  const [solvedSet, setSolvedSet] = useState<Set<number>>(new Set());
  const [dueSet, setDueSet] = useState<Set<number>>(new Set());
  const [reviewSet, setReviewSet] = useState<Set<number>>(new Set());
  const [bookmarkedSet, setBookmarkedSet] = useState<Set<number>>(new Set());
  const [notesMap, setNotesMap] = useState<Record<number, string>>({});

  useEffect(() => {
    const allIds = problems.map((p) => p.id);
    const sync = () => {
      setSolvedSet(new Set(ProgressStore.getSolvedIds()));
      setDueSet(new Set(ProgressStore.getDueIds(allIds)));
      setReviewSet(new Set(ProgressStore.getNeedsReviewIds()));
      setBookmarkedSet(new Set(ProgressStore.getBookmarkedIds()));
      const notes: Record<number, string> = {};
      for (const p of problems) {
        const n = ProgressStore.getNote(p.id);
        if (n) notes[p.id] = n;
      }
      setNotesMap(notes);
    };
    sync();

    return ProgressStore.subscribe(sync);
  }, [problems]);

  const handleToggleSolved = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    ProgressStore.toggleSolved(id);
  };

  const handleCycleConfidence = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const current: ConfidenceLevel = ProgressStore.getConfidence(id);
    const next: ConfidenceLevel =
      current === 'unseen' ? 'review' : current === 'review' ? 'confident' : 'unseen';
    ProgressStore.setConfidence(id, next);
  };

  const handleToggleBookmark = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    ProgressStore.toggleBookmarked(id);
  };

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toString().includes(q) ||
        p.category.toLowerCase().includes(q);

      const matchesDiff =
        selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;

      const matchesPattern =
        selectedPattern === 'All' || p.pattern === selectedPattern;

      let matchesStatus = true;
      if (selectedStatus === 'Due') {
        matchesStatus = dueSet.has(p.id);
      } else if (selectedStatus === 'Solved') {
        matchesStatus = solvedSet.has(p.id);
      } else if (selectedStatus === 'Unsolved') {
        matchesStatus = !solvedSet.has(p.id);
      } else if (selectedStatus === 'Needs Review') {
        matchesStatus = reviewSet.has(p.id);
      } else if (selectedStatus === 'Bookmarked') {
        matchesStatus = bookmarkedSet.has(p.id);
      }

      const matchesSchema = !anchorsOnly || p.schemaRole === 'anchor';

      return matchesSearch && matchesDiff && matchesPattern && matchesStatus && matchesSchema;
    });
  }, [problems, search, selectedDifficulty, selectedPattern, selectedStatus, anchorsOnly, solvedSet, dueSet, reviewSet, bookmarkedSet]);

  const getDifficultyBadge = (diff: string) => {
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

  return (
    <div className="space-y-4">
      {/* Controls Bar: Search, Status Pills, Difficulty Pills, Pattern Select */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-4 rounded-xl bg-[#0c0c0c] border border-[#222222]">
        <div className="relative flex-1 min-w-[220px] xl:max-w-sm">
          <Search className="w-4 h-4 text-text-dim absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by title, #ID, or pattern..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-xs text-white placeholder:text-text-dim focus:outline-none focus:border-accent-cyan transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Pills */}
          <div className="inline-flex flex-wrap p-0.5 rounded-lg bg-[#141414] border border-[#262626] text-xs">
            {(['All', 'Due', 'Unsolved', 'Needs Review', 'Solved', 'Bookmarked'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-sans transition-colors whitespace-nowrap ${
                  selectedStatus === status
                    ? 'bg-[#222222] text-white font-medium shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAnchorsOnly((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
              anchorsOnly
                ? 'bg-[#0e1726] text-accent-cyan border-accent-cyan/50'
                : 'bg-[#141414] text-text-muted hover:text-white border-[#262626]'
            }`}
            title="Show only canonical Anchor problems (~1-2 per pattern)"
          >
            <Anchor className="w-3 h-3" />
            <span>Anchors Only</span>
          </button>

          {/* Difficulty Pills */}
          <div className="inline-flex p-0.5 rounded-lg bg-[#141414] border border-[#262626] text-xs">
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-sans transition-colors ${
                  selectedDifficulty === diff
                    ? 'bg-[#222222] text-white font-medium shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Pattern Selector */}
          <select
            value={selectedPattern}
            onChange={(e) => setSelectedPattern(e.target.value)}
            aria-label="Filter by pattern"
            className="px-2.5 py-1.5 rounded-lg bg-[#141414] border border-[#262626] text-[11px] font-sans text-text-secondary focus:outline-none focus:border-accent-cyan cursor-pointer"
          >
            <option value="All">All Patterns ({PATTERNS.length})</option>
            {PATTERNS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.problemCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-text-dim px-1">
        <span>
          Showing <strong className="text-white">{filteredProblems.length}</strong> of {problems.length} problems
        </span>
        <div className="flex items-center gap-3">
          <span className="text-accent-emerald">{solvedSet.size} Confident</span>
          <span>•</span>
          <span className="text-accent-amber">{reviewSet.size} Needs Review</span>
          <span>•</span>
          <span className="text-text-secondary">{bookmarkedSet.size} Saved</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-[#222222] bg-[#080808] shadow-2xl">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#0e0e0e] border-b border-[#222222] text-text-muted font-mono uppercase tracking-wider text-[10px]">
            <tr>
              <th scope="col" className="py-2.5 px-2.5 w-10 text-center whitespace-nowrap">State</th>
              <th scope="col" className="py-2.5 px-2 w-8 text-center" title="Bookmarked">
                <Bookmark className="w-3.5 h-3.5 mx-auto text-text-muted" />
              </th>
              <th scope="col" className="py-2.5 px-2.5 w-14 whitespace-nowrap">#ID</th>
              <th scope="col" className="py-2.5 px-3">Problem</th>
              <th scope="col" className="py-2.5 px-3 whitespace-nowrap hidden lg:table-cell">Pattern</th>
              <th scope="col" className="py-2.5 px-2.5 whitespace-nowrap">Difficulty</th>
              <th scope="col" className="py-2.5 px-3 whitespace-nowrap hidden xl:table-cell">Optimal Big-O</th>
              <th scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#161616]">
            {filteredProblems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-text-muted text-xs">
                  No problems match the selected filters.
                </td>
              </tr>
            ) : (
              filteredProblems.map((problem) => {
                const isSolved = solvedSet.has(problem.id);
                const isReview = reviewSet.has(problem.id);
                const isBookmarked = bookmarkedSet.has(problem.id);
                const note = notesMap[problem.id];

                return (
                  <tr
                    key={problem.id}
                    className="hover:bg-[#101010] transition-colors group"
                  >
                    {/* Confidence / Solved Button */}
                    <td className="py-2.5 px-2.5 text-center">
                      <button
                        type="button"
                        onClick={(e) => handleCycleConfidence(problem.id, e)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          handleToggleSolved(problem.id, e);
                        }}
                        aria-label={
                          isSolved
                            ? 'Confident (click to reset)'
                            : isReview
                            ? 'Needs Review (click to mark confident)'
                            : 'Unseen (click to flag for review)'
                        }
                        title={
                          isSolved
                            ? 'Confident — click to reset'
                            : isReview
                            ? 'Needs Review — click to mark confident'
                            : 'Click to flag Needs Review (2nd click = Confident)'
                        }
                        className={`w-6 h-6 rounded-md mx-auto flex items-center justify-center transition-all border ${
                          isSolved
                            ? 'bg-[#062817] text-[#34d399] border-[#059669]/50'
                            : isReview
                            ? 'bg-[#2a1b04] text-[#fbbf24] border-[#d97706]/50'
                            : 'bg-[#141414] text-transparent hover:text-text-muted border-[#262626] hover:border-[#383838]'
                        }`}
                      >
                        {isReview ? (
                          <RotateCcw className="w-3.5 h-3.5" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>

                    {/* Bookmark Ribbon */}
                    <td className="py-2.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => handleToggleBookmark(problem.id, e)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                        className={`transition-colors ${
                          isBookmarked
                            ? 'text-[#fbbf24]'
                            : 'text-text-dim hover:text-text-muted'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#fbbf24]' : ''}`} />
                      </button>
                    </td>

                    {/* Problem ID */}
                    <td className="py-2.5 px-2.5 font-mono text-text-dim whitespace-nowrap">
                      #{problem.id}
                    </td>

                    {/* Title + Anchor/Delta badge + optional personal note cue */}
                    <td className="py-2.5 px-3 font-medium text-text-primary">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={getUrl(`/problem/${problem.id}/`)}
                          className="hover:text-white hover:underline transition-colors leading-snug"
                        >
                          {problem.title}
                        </a>
                        {problem.schemaRole === 'anchor' && (
                          <span
                            title="Canonical Anchor Schema"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#0e1726] text-accent-cyan border border-accent-cyan/30"
                          >
                            Anchor
                          </span>
                        )}
                        {note && (
                          <span
                            title={`Note: ${note}`}
                            className="inline-flex items-center text-accent-cyan/80 shrink-0"
                          >
                            <StickyNote className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                      {problem.deltaNote && (
                        <span className="text-[11px] text-text-dim block mt-0.5 line-clamp-1">
                          Δ #{problem.anchorId}: {problem.deltaNote}
                        </span>
                      )}
                      <span className="lg:hidden text-[11px] text-text-muted block mt-0.5">
                        {problem.category}
                      </span>
                    </td>

                    {/* Pattern */}
                    <td className="py-2.5 px-3 whitespace-nowrap hidden lg:table-cell">
                      <a
                        href={getUrl(`/patterns/${problem.pattern}/`)}
                        className="text-text-muted hover:text-accent-cyan transition-colors"
                      >
                        {problem.category}
                      </a>
                    </td>

                    {/* Difficulty */}
                    <td className="py-2.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono border ${getDifficultyBadge(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    {/* Complexity */}
                    <td className="py-2.5 px-3 font-mono text-[11px] text-text-dim whitespace-nowrap hidden xl:table-cell">
                      <span className="text-accent-cyan">{problem.optimal.complexity.time}</span>
                      <span className="text-text-dim mx-1">/</span>
                      <span className="text-accent-purple">{problem.optimal.complexity.space}</span>
                    </td>

                    {/* Actions */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`https://leetcode.com/problems/${problem.slug}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open ${problem.title} on LeetCode`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono bg-[#111111] hover:bg-[#1a1a1a] text-text-muted hover:text-white border border-[#262626] transition-colors"
                        >
                          <span>LC</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <a
                          href={getUrl(`/problem/${problem.id}/`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-medium bg-[#141414] hover:bg-[#1e1e1e] text-text-primary hover:text-white border border-[#262626] hover:border-[#383838] transition-all"
                        >
                          <span>Revise</span>
                          <span className="text-accent-emerald">→</span>
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
