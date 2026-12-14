import { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Brain,
  Timer,
  Briefcase,
  Download,
  Upload,
  Anchor,
} from 'lucide-react';
import type { LeetCodeProblem } from '../../types/problem';
import { ProgressStore } from '../../utils/progress';
import { getUrl } from '../../utils/url';

interface DashboardStatsProps {
  problems: LeetCodeProblem[];
}

export default function DashboardStats({ problems }: DashboardStatsProps) {
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [dueIds, setDueIds] = useState<number[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [noteCount, setNoteCount] = useState(0);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const allIds = problems.map((p) => p.id);
    const sync = () => {
      setSolvedIds(ProgressStore.getSolvedIds());
      setDueIds(ProgressStore.getDueIds(allIds));
      setBookmarkedIds(ProgressStore.getBookmarkedIds());
      setNoteCount(ProgressStore.getNoteCount());
    };
    sync();
    return ProgressStore.subscribe(sync);
  }, [problems]);

  const total = problems.length || 150;
  const solvedCount = solvedIds.length;
  const dueCount = dueIds.length;
  const bookmarkedCount = bookmarkedIds.length;
  const progressPct = Math.round((solvedCount / total) * 100);

  const solvedSet = new Set(solvedIds);
  const anchors = problems.filter((p) => p.schemaRole === 'anchor');
  const anchorsMastered = anchors.filter((p) => solvedSet.has(p.id)).length;

  const easySolved = problems.filter((p) => p.difficulty === 'Easy' && solvedSet.has(p.id)).length;
  const mediumSolved = problems.filter((p) => p.difficulty === 'Medium' && solvedSet.has(p.id)).length;
  const hardSolved = problems.filter((p) => p.difficulty === 'Hard' && solvedSet.has(p.id)).length;

  const easyTotal = problems.filter((p) => p.difficulty === 'Easy').length;
  const mediumTotal = problems.filter((p) => p.difficulty === 'Medium').length;
  const hardTotal = problems.filter((p) => p.difficulty === 'Hard').length;

  const handleExport = () => {
    const json = ProgressStore.exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leetcode-150-revision-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = ProgressStore.importStateJson(String(reader.result || ''));
      setImportFeedback(
        res.ok
          ? `Restored progress (${res.importedCount ?? 0} items)`
          : res.error || 'Import failed'
      );
      setTimeout(() => setImportFeedback(null), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <section className="p-4 sm:p-5 rounded-2xl bg-[#0a0a0a] border border-[#262626] shadow-2xl space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 divide-y sm:divide-y-0 lg:divide-x divide-[#1f1f1f]">
        {/* Overall Mastery */}
        <div className="space-y-1.5 pt-2 sm:pt-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
              Revision Mastery
            </span>
            <CheckCircle2 className="w-4 h-4 text-accent-emerald" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-white flex items-baseline gap-2">
            <span>{solvedCount}</span>
            <span className="text-xs text-text-muted font-normal font-mono">/ {total} ({progressPct}%)</span>
          </div>
          <div className="w-full bg-[#171717] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-accent-cyan to-accent-emerald h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(solvedCount > 0 ? 3 : 0, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Anchor Schemas & Spaced Queue */}
        <div className="space-y-1.5 pt-4 sm:pt-0 lg:pl-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
              Anchor Schemas
            </span>
            <Anchor className="w-4 h-4 text-accent-cyan" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono text-accent-cyan flex items-baseline gap-2">
            <span>{anchorsMastered}</span>
            <span className="text-xs text-text-muted font-normal font-mono">/ {anchors.length} core</span>
          </div>
          <p className="text-[11px] text-text-muted font-sans">
            {dueCount} due now · {bookmarkedCount} saved · {noteCount} notes
          </p>
        </div>

        {/* Difficulty Coverage */}
        <div className="space-y-1.5 pt-4 lg:pt-0 lg:pl-5">
          <span className="text-xs font-mono text-text-muted uppercase tracking-wider">
            Difficulty Coverage
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono pt-1">
            <span className="text-[#34d399]">{easySolved}/{easyTotal} Easy</span>
            <span className="text-[#fbbf24]">{mediumSolved}/{mediumTotal} Med</span>
            <span className="text-[#f87171]">{hardSolved}/{hardTotal} Hard</span>
          </div>
          <div className="w-full bg-[#171717] h-1.5 rounded-full overflow-hidden flex mt-1">
            <div className="bg-[#34d399]/80 h-full" style={{ width: `${Math.round((easyTotal / total) * 100)}%` }} />
            <div className="bg-[#fbbf24]/80 h-full" style={{ width: `${Math.round((mediumTotal / total) * 100)}%` }} />
            <div className="bg-[#f87171]/80 h-full" style={{ width: `${Math.round((hardTotal / total) * 100)}%` }} />
          </div>
        </div>

        {/* Interleaved Practice Modes & Backup */}
        <div className="space-y-2 pt-4 lg:pt-0 lg:pl-5 flex flex-col justify-between">
          <a
            href={getUrl('/practice/?mode=due')}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#0d192b] hover:bg-[#132440] text-accent-cyan border border-accent-cyan/40 text-xs font-medium transition-colors"
          >
            <Brain className="w-3.5 h-3.5" />
            <span>
              {dueCount > 0
                ? `Start Daily Due Queue (${dueCount})`
                : 'Start Interleaved Recall'}
            </span>
          </a>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <a
              href={getUrl('/practice/?mode=sprint')}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-[#121212] hover:bg-[#1a1a1a] text-accent-amber border border-[#262626] transition-colors"
              title="10 unlabeled problems x 30 seconds"
            >
              <Timer className="w-3 h-3" />
              <span>5m Sprint</span>
            </a>
            <a
              href={getUrl('/practice/?mode=mock')}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-[#121212] hover:bg-[#1a1a1a] text-accent-emerald border border-[#262626] transition-colors"
              title="2 interleaved Medium/Hard problems in 25 mins"
            >
              <Briefcase className="w-3 h-3" />
              <span>25m Mock</span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-[#0f0f0f] hover:bg-[#1a1a1a] text-text-muted hover:text-white border border-[#222222] transition-colors"
              title="Export progress and notes as JSON"
            >
              <Download className="w-3 h-3" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md bg-[#0f0f0f] hover:bg-[#1a1a1a] text-text-muted hover:text-white border border-[#222222] transition-colors"
              title="Import saved JSON progress"
            >
              <Upload className="w-3 h-3" />
              <span>Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
          {importFeedback && (
            <p className="text-[11px] font-mono text-accent-emerald text-center">{importFeedback}</p>
          )}
        </div>
      </div>
    </section>
  );
}
