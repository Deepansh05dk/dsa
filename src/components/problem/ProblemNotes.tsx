import { useState, useEffect } from 'react';
import { StickyNote, Check } from 'lucide-react';
import { ProgressStore } from '../../utils/progress';

interface ProblemNotesProps {
  problemId: number;
}

export default function ProblemNotes({ problemId }: ProblemNotesProps) {
  const [note, setNote] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    setNote(ProgressStore.getNote(problemId));
  }, [problemId]);

  const handleSave = (nextVal: string) => {
    setNote(nextVal);
    ProgressStore.setNote(problemId, nextVal);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1200);
  };

  return (
    <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-[#222222] space-y-2">
      <div className="flex items-center justify-between text-xs font-mono">
        <label
          htmlFor={`problem-note-${problemId}`}
          className="flex items-center gap-1.5 text-accent-cyan font-medium"
        >
          <StickyNote className="w-3.5 h-3.5" />
          <span>My Quick Recall Note / Gotcha</span>
        </label>
        {savedFlash && (
          <span className="inline-flex items-center gap-1 text-[11px] text-accent-emerald">
            <Check className="w-3 h-3" />
            <span>Saved locally</span>
          </span>
        )}
      </div>

      <input
        id={`problem-note-${problemId}`}
        type="text"
        value={note}
        onChange={(e) => handleSave(e.target.value)}
        placeholder="Jot down a 1-line mental trigger (e.g. 'Use l <= r, return right pointer')..."
        className="w-full px-3 py-2 rounded-lg bg-[#050505] border border-[#222222] focus:border-accent-cyan text-xs sm:text-sm text-white placeholder:text-text-dim focus:outline-none transition-colors"
      />
    </div>
  );
}
