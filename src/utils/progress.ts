/**
 * Progress, SM-2 spaced repetition, confidence, notes, and study-preference
 * persistence utilities for the LeetCode 150 revision platform.
 * Backwards-compatible with legacy lc150_solved_problems and lc150_bookmarked_problems keys.
 */

export type ConfidenceLevel = 'unseen' | 'review' | 'confident';
export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
export type CodeLanguage = 'python' | 'typescript';

export interface ProblemRevisionMeta {
  confidence: ConfidenceLevel;
  lastReviewedAt?: number;
  reviewCount: number;
  note?: string;
  easeFactor?: number;
  intervalDays?: number;
  nextReviewAt?: number;
  streak?: number;
  lastGrade?: ReviewGrade;
  hypercorrection?: boolean;
}

export interface ExportedRevisionData {
  version: 2;
  exportedAt: string;
  solved: number[];
  bookmarked: number[];
  meta: Record<string, ProblemRevisionMeta>;
  preferredLanguage: CodeLanguage;
  recallMode: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const SOLVED_KEY = 'lc150_solved_problems';
const BOOKMARKED_KEY = 'lc150_bookmarked_problems';
const META_KEY = 'lc150_revision_meta';
const LANG_KEY = 'lc150_code_language';
const RECALL_KEY = 'lc150_recall_mode';
const EVENT_NAME = 'lc150_progress_update';

function getStoredSet(key: string): Set<number> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : []);
  } catch {
    return new Set();
  }
}

function saveStoredSet(key: string, set: Set<number>, emit = true) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
    if (emit) {
      window.dispatchEvent(new CustomEvent(EVENT_NAME));
    }
  } catch (err) {
    console.warn('[Progress] Error saving to localStorage:', err);
  }
}

function getMetaMap(): Record<string, ProblemRevisionMeta> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMetaMap(map: Record<string, ProblemRevisionMeta>, emit = true) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(META_KEY, JSON.stringify(map));
    if (emit) {
      window.dispatchEvent(new CustomEvent(EVENT_NAME));
    }
  } catch (err) {
    console.warn('[Progress] Error saving revision meta:', err);
  }
}

function emitUpdate() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

/**
 * Pure SM-2 interval computation for spaced-repetition scheduling.
 */
export function computeNextSchedule(
  prev: ProblemRevisionMeta | undefined,
  grade: ReviewGrade,
  now = Date.now(),
  wasHighConfidenceError = false
): {
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: number;
  streak: number;
  confidence: ConfidenceLevel;
  hypercorrection: boolean;
} {
  const prevEase = prev?.easeFactor ?? 2.5;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevStreak = prev?.streak ?? 0;

  let easeFactor = prevEase;
  let intervalDays = 1;
  let streak = prevStreak;
  let confidence: ConfidenceLevel = 'review';

  if (grade === 'again') {
    easeFactor = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    intervalDays = 1;
    streak = 0;
    confidence = 'review';
  } else if (grade === 'hard') {
    easeFactor = Math.max(1.3, Number((prevEase - 0.1).toFixed(2)));
    intervalDays = prevInterval <= 1 ? 3 : Math.max(2, Math.round(prevInterval * 1.2));
    streak = prevStreak + 1;
    confidence = 'review';
  } else if (grade === 'good') {
    intervalDays =
      prevInterval === 0 ? 7 : prevInterval === 1 ? 6 : Math.round(prevInterval * prevEase);
    streak = prevStreak + 1;
    confidence = 'confident';
  } else {
    // 'easy'
    easeFactor = Number(Math.min(3.0, prevEase + 0.15).toFixed(2));
    intervalDays =
      prevInterval === 0
        ? 21
        : Math.max(14, Math.round(prevInterval * (prevEase + 0.35)));
    streak = prevStreak + 1;
    confidence = 'confident';
  }

  return {
    easeFactor,
    intervalDays,
    nextReviewAt: now + intervalDays * DAY_MS,
    streak,
    confidence,
    hypercorrection: wasHighConfidenceError && grade === 'again',
  };
}

export const ProgressStore = {
  isSolved(problemId: number): boolean {
    return getStoredSet(SOLVED_KEY).has(problemId);
  },

  toggleSolved(problemId: number): boolean {
    const set = getStoredSet(SOLVED_KEY);
    const newState = !set.has(problemId);
    if (newState) {
      set.add(problemId);
    } else {
      set.delete(problemId);
    }
    saveStoredSet(SOLVED_KEY, set, false);

    const map = getMetaMap();
    const key = String(problemId);
    const prev = map[key] || { confidence: 'unseen', reviewCount: 0 };
    const now = Date.now();
    map[key] = {
      ...prev,
      confidence: newState ? 'confident' : 'unseen',
      lastReviewedAt: newState ? now : prev.lastReviewedAt,
      reviewCount: newState ? (prev.reviewCount || 0) + 1 : prev.reviewCount || 0,
      intervalDays: newState ? Math.max(7, prev.intervalDays ?? 7) : 0,
      nextReviewAt: newState ? now + Math.max(7, prev.intervalDays ?? 7) * DAY_MS : undefined,
    };
    saveMetaMap(map, true);
    return newState;
  },

  getSolvedIds(): number[] {
    return Array.from(getStoredSet(SOLVED_KEY));
  },

  getSolvedCount(): number {
    return getStoredSet(SOLVED_KEY).size;
  },

  isBookmarked(problemId: number): boolean {
    return getStoredSet(BOOKMARKED_KEY).has(problemId);
  },

  toggleBookmarked(problemId: number): boolean {
    const set = getStoredSet(BOOKMARKED_KEY);
    const newState = !set.has(problemId);
    if (newState) {
      set.add(problemId);
    } else {
      set.delete(problemId);
    }
    saveStoredSet(BOOKMARKED_KEY, set);
    return newState;
  },

  getBookmarkedIds(): number[] {
    return Array.from(getStoredSet(BOOKMARKED_KEY));
  },

  getBookmarkedCount(): number {
    return getStoredSet(BOOKMARKED_KEY).size;
  },

  getProblemMeta(problemId: number): ProblemRevisionMeta {
    const map = getMetaMap();
    const entry = map[String(problemId)];
    const solved = getStoredSet(SOLVED_KEY).has(problemId);
    if (entry) {
      if (solved && entry.confidence === 'unseen') {
        return { ...entry, confidence: 'confident' };
      }
      return entry;
    }
    return {
      confidence: solved ? 'confident' : 'unseen',
      reviewCount: solved ? 1 : 0,
    };
  },

  getConfidence(problemId: number): ConfidenceLevel {
    return this.getProblemMeta(problemId).confidence;
  },

  setConfidence(problemId: number, confidence: ConfidenceLevel): void {
    const set = getStoredSet(SOLVED_KEY);
    if (confidence === 'confident') {
      set.add(problemId);
    } else {
      set.delete(problemId);
    }
    saveStoredSet(SOLVED_KEY, set, false);

    const map = getMetaMap();
    const key = String(problemId);
    const prev = map[key] || { confidence: 'unseen', reviewCount: 0 };
    const now = Date.now();
    const intervalDays = confidence === 'confident' ? 7 : confidence === 'review' ? 1 : 0;
    map[key] = {
      ...prev,
      confidence,
      lastReviewedAt: confidence === 'unseen' ? prev.lastReviewedAt : now,
      reviewCount: confidence === 'unseen' ? prev.reviewCount || 0 : (prev.reviewCount || 0) + 1,
      intervalDays,
      nextReviewAt: confidence === 'unseen' ? undefined : now + intervalDays * DAY_MS,
    };
    saveMetaMap(map, true);
  },

  /**
   * Records a spaced-repetition review grade ('again' | 'hard' | 'good' | 'easy')
   * and updates nextReviewAt, easeFactor, streak, and confidence.
   */
  recordReview(
    problemId: number,
    grade: ReviewGrade,
    wasHighConfidenceError = false,
    now = Date.now()
  ): ProblemRevisionMeta {
    const map = getMetaMap();
    const key = String(problemId);
    const prev = map[key] || { confidence: this.getConfidence(problemId), reviewCount: 0 };
    const sched = computeNextSchedule(prev, grade, now, wasHighConfidenceError);

    const set = getStoredSet(SOLVED_KEY);
    if (sched.confidence === 'confident') {
      set.add(problemId);
    } else {
      set.delete(problemId);
    }
    saveStoredSet(SOLVED_KEY, set, false);

    const nextMeta: ProblemRevisionMeta = {
      ...prev,
      confidence: sched.confidence,
      lastReviewedAt: now,
      reviewCount: (prev.reviewCount || 0) + 1,
      easeFactor: sched.easeFactor,
      intervalDays: sched.intervalDays,
      nextReviewAt: sched.nextReviewAt,
      streak: sched.streak,
      lastGrade: grade,
      hypercorrection: sched.hypercorrection,
    };

    map[key] = nextMeta;
    saveMetaMap(map, true);
    return nextMeta;
  },

  getNextIntervalPreview(problemId: number, grade: ReviewGrade): number {
    const meta = this.getProblemMeta(problemId);
    return computeNextSchedule(meta, grade).intervalDays;
  },

  /**
   * Returns problem IDs currently due for spaced review, ordered by priority:
   * 1. Hypercorrection flags (high-confidence misses)
   * 2. Needs Review / overdue items (earliest nextReviewAt first)
   * 3. Bookmarked unseen items
   */
  getDueIds(allProblemIds: number[], now = Date.now()): number[] {
    const map = getMetaMap();
    const solvedSet = getStoredSet(SOLVED_KEY);
    const bookmarkedSet = getStoredSet(BOOKMARKED_KEY);

    const dueWithPriority: Array<{ id: number; priority: number; dueAt: number }> = [];

    for (const id of allProblemIds) {
      const meta = map[String(id)];
      const isSolved = solvedSet.has(id);

      if (meta?.hypercorrection) {
        dueWithPriority.push({ id, priority: 0, dueAt: meta.nextReviewAt ?? 0 });
        continue;
      }

      if (meta?.nextReviewAt !== undefined && meta.nextReviewAt <= now) {
        dueWithPriority.push({
          id,
          priority: meta.confidence === 'review' ? 1 : 2,
          dueAt: meta.nextReviewAt,
        });
        continue;
      }

      if (meta?.confidence === 'review') {
        dueWithPriority.push({ id, priority: 1, dueAt: meta.lastReviewedAt ?? 0 });
        continue;
      }

      if (!isSolved && bookmarkedSet.has(id)) {
        dueWithPriority.push({ id, priority: 3, dueAt: 0 });
      }
    }

    dueWithPriority.sort((a, b) => a.priority - b.priority || a.dueAt - b.dueAt);
    return dueWithPriority.map((item) => item.id);
  },

  isDue(problemId: number, now = Date.now()): boolean {
    const meta = this.getProblemMeta(problemId);
    if (meta.hypercorrection || meta.confidence === 'review') return true;
    if (meta.nextReviewAt !== undefined) return meta.nextReviewAt <= now;
    return false;
  },

  getNeedsReviewIds(): number[] {
    const map = getMetaMap();
    const ids: number[] = [];
    for (const [k, meta] of Object.entries(map)) {
      if (meta?.confidence === 'review') {
        const num = Number(k);
        if (!Number.isNaN(num)) ids.push(num);
      }
    }
    return ids;
  },

  getNeedsReviewCount(): number {
    return this.getNeedsReviewIds().length;
  },

  getNote(problemId: number): string {
    return getMetaMap()[String(problemId)]?.note || '';
  },

  setNote(problemId: number, note: string): void {
    const map = getMetaMap();
    const key = String(problemId);
    const prev = map[key] || { confidence: this.getConfidence(problemId), reviewCount: 0 };
    const trimmed = note.trim();
    if (!trimmed && prev.confidence === 'unseen' && !prev.lastReviewedAt) {
      delete map[key];
    } else {
      map[key] = {
        ...prev,
        note: trimmed || undefined,
      };
    }
    saveMetaMap(map, true);
  },

  getNoteCount(): number {
    const map = getMetaMap();
    return Object.values(map).filter((m) => Boolean(m?.note && m.note.trim().length > 0)).length;
  },

  getPreferredLanguage(): CodeLanguage {
    if (typeof window === 'undefined') return 'python';
    try {
      const val = localStorage.getItem(LANG_KEY);
      return val === 'typescript' ? 'typescript' : 'python';
    } catch {
      return 'python';
    }
  },

  setPreferredLanguage(lang: CodeLanguage): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(LANG_KEY, lang);
      emitUpdate();
    } catch {}
  },

  getRecallMode(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem(RECALL_KEY) === 'true';
    } catch {
      return false;
    }
  },

  setRecallMode(enabled: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(RECALL_KEY, String(enabled));
      emitUpdate();
    } catch {}
  },

  exportStateJson(): string {
    const payload: ExportedRevisionData = {
      version: 2,
      exportedAt: new Date().toISOString(),
      solved: this.getSolvedIds(),
      bookmarked: this.getBookmarkedIds(),
      meta: getMetaMap(),
      preferredLanguage: this.getPreferredLanguage(),
      recallMode: this.getRecallMode(),
    };
    return JSON.stringify(payload, null, 2);
  },

  importStateJson(raw: string): { ok: boolean; error?: string; importedCount?: number } {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON backup object.' };
      }

      const solved = Array.isArray(parsed.solved)
        ? parsed.solved.filter((x: unknown) => typeof x === 'number')
        : [];
      const bookmarked = Array.isArray(parsed.bookmarked)
        ? parsed.bookmarked.filter((x: unknown) => typeof x === 'number')
        : [];

      saveStoredSet(SOLVED_KEY, new Set(solved), false);
      saveStoredSet(BOOKMARKED_KEY, new Set(bookmarked), false);

      if (parsed.meta && typeof parsed.meta === 'object') {
        saveMetaMap(parsed.meta as Record<string, ProblemRevisionMeta>, false);
      }
      if (parsed.preferredLanguage === 'python' || parsed.preferredLanguage === 'typescript') {
        try {
          localStorage.setItem(LANG_KEY, parsed.preferredLanguage);
        } catch {}
      }
      if (typeof parsed.recallMode === 'boolean') {
        try {
          localStorage.setItem(RECALL_KEY, String(parsed.recallMode));
        } catch {}
      }

      emitUpdate();
      return { ok: true, importedCount: solved.length + bookmarked.length };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Failed to parse backup JSON.' };
    }
  },

  subscribe(callback: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener(EVENT_NAME, callback);
    return () => window.removeEventListener(EVENT_NAME, callback);
  },
};
