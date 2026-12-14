import type { LeetCodeProblem, PatternMeta } from '../../types/problem';
import type { VisualizerStep } from '../../types/visualizer';
import type { CodeLanguage } from '../progress';

/**
 * Selects the 2-3 highest-signal lines in a solution (loop invariants,
 * pointer moves, DP transitions, or key conditions) for Faded Recall quizzes.
 * Returns 1-based line numbers.
 */
export function extractCruxLines(
  code: string,
  language: CodeLanguage,
  maxLines = 3
): number[] {
  const rawLines = (code || '').replace(/\r\n/g, '\n').split('\n');
  const scored: Array<{ lineNum: number; score: number }> = [];

  for (let i = 0; i < rawLines.length; i++) {
    const lineNum = i + 1;
    const trimmed = rawLines[i].trim();

    if (!trimmed) continue;
    if (trimmed === '{' || trimmed === '}' || trimmed === '};' || trimmed === ')') continue;
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('def ') || trimmed.startsWith('class ') || trimmed.startsWith('function ')) continue;
    if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) continue;
    if (trimmed === 'else:' || trimmed === 'else {') continue;

    let score = 0;

    // Core control / invariant / transition signals
    if (/\bwhile\b/.test(trimmed)) score += 5;
    if (/\bif\b|\belif\b/.test(trimmed)) score += 3;
    if (/dp\[|memo\[|seen\[|counts\[|heapq\.|heappush|popleft/.test(trimmed)) score += 6;
    if (/\+=|-=|\+\+|--|\.next\s*=|left\s*=|right\s*=|mid\s*=/.test(trimmed)) score += 5;
    if (/max\(|min\(|Math\.max|Math\.min/.test(trimmed)) score += 5;
    if (trimmed.startsWith('return ') && trimmed.length > 14) score += 2;
    if (/^return\s+(res|ans|result|best|count|total|True|False|true|false|-1|0);?$/.test(trimmed)) score -= 3;
    if (/^(let|const)\s+[a-zA-Z_]+\s*=\s*(0|1|-1|\[\]|''|"");?$/.test(trimmed)) score -= 2;
    if (language === 'python' && /^[a-zA-Z_,\s]+\s*=\s*(0|1|-1|\[\]|{}|set\(\)|""|'')$/.test(trimmed)) score -= 2;

    if (score > 0) {
      scored.push({ lineNum, score });
    }
  }

  // Fallback if function is very short
  if (scored.length === 0) {
    for (let i = 0; i < rawLines.length; i++) {
      const t = rawLines[i].trim();
      if (t && !t.startsWith('def ') && !t.startsWith('function ') && t !== '{' && t !== '}') {
        scored.push({ lineNum: i + 1, score: 1 });
      }
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.lineNum - b.lineNum)
    .slice(0, Math.min(maxLines, Math.max(1, scored.length)))
    .map((s) => s.lineNum)
    .sort((a, b) => a - b);
}

// Confusable pattern clusters for stronger discrimination practice
const CONFUSABLE_GROUPS: Record<string, string[]> = {
  'array-string': ['two-pointers', 'sliding-window', 'hashmap', 'kadanes-algorithm'],
  'two-pointers': ['sliding-window', 'array-string', 'binary-search', 'hashmap'],
  'sliding-window': ['two-pointers', 'hashmap', '1d-dp', 'kadanes-algorithm'],
  'matrix': ['graph-general', 'graph-bfs', 'multidimensional-dp', 'array-string'],
  'hashmap': ['array-string', 'two-pointers', 'sliding-window', 'intervals'],
  'intervals': ['heap', 'array-string', 'two-pointers', 'binary-search'],
  'stack': ['array-string', 'two-pointers', '1d-dp', 'linked-list'],
  'linked-list': ['two-pointers', 'divide-and-conquer', 'stack', 'hashmap'],
  'binary-tree-general': ['binary-tree-bfs', 'binary-search-tree', 'divide-and-conquer', 'backtracking'],
  'binary-tree-bfs': ['binary-tree-general', 'graph-bfs', 'binary-search-tree', 'stack'],
  'binary-search-tree': ['binary-tree-general', 'binary-search', 'binary-tree-bfs', 'divide-and-conquer'],
  'graph-general': ['graph-bfs', 'matrix', 'backtracking', 'binary-tree-general'],
  'graph-bfs': ['graph-general', 'binary-tree-bfs', 'matrix', '1d-dp'],
  'trie': ['backtracking', 'hashmap', 'binary-tree-general', 'graph-general'],
  'backtracking': ['1d-dp', 'multidimensional-dp', 'graph-general', 'trie'],
  'divide-and-conquer': ['binary-search', 'binary-tree-general', 'linked-list', 'heap'],
  'kadanes-algorithm': ['1d-dp', 'sliding-window', 'array-string', 'two-pointers'],
  'binary-search': ['two-pointers', 'divide-and-conquer', 'binary-search-tree', 'array-string'],
  'heap': ['intervals', 'binary-search', 'divide-and-conquer', 'hashmap'],
  'bit-manipulation': ['math', 'array-string', 'hashmap', '1d-dp'],
  'math': ['bit-manipulation', 'binary-search', 'array-string', '1d-dp'],
  '1d-dp': ['multidimensional-dp', 'kadanes-algorithm', 'backtracking', 'sliding-window'],
  'multidimensional-dp': ['1d-dp', 'matrix', 'backtracking', 'graph-general'],
};

/**
 * Generates 4 deterministic pattern choices (the correct pattern + 3 confusable distractors).
 */
export function buildPatternChoices(
  problem: LeetCodeProblem,
  allPatterns: PatternMeta[]
): PatternMeta[] {
  const bySlug = new Map(allPatterns.map((p) => [p.slug, p]));
  const correct = bySlug.get(problem.pattern);
  if (!correct) return allPatterns.slice(0, 4);

  const distractorSlugs = CONFUSABLE_GROUPS[problem.pattern] || [];
  const choices: PatternMeta[] = [correct];

  for (const slug of distractorSlugs) {
    if (choices.length >= 4) break;
    const candidate = bySlug.get(slug);
    if (candidate && candidate.slug !== correct.slug) {
      choices.push(candidate);
    }
  }

  for (const pat of allPatterns) {
    if (choices.length >= 4) break;
    if (!choices.some((c) => c.slug === pat.slug)) {
      choices.push(pat);
    }
  }

  // Deterministic shuffle seeded by problem.id
  const arr = [...choices];
  let seed = problem.id * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface StepPrediction {
  prompt: string;
  options: string[];
  correctOption: string;
  explanation: string;
}

/**
 * Builds an active prediction question from the transition between
 * currentStep and nextStep for Prediction-Error Learning in the visualizer.
 */
export function buildStepPrediction(
  currentStep: VisualizerStep,
  nextStep: VisualizerStep
): StepPrediction | null {
  if (!currentStep || !nextStep) return null;

  // 1. Array pointer transition
  const currPtrs = currentStep.arrayState?.pointers || [];
  const nextPtrs = nextStep.arrayState?.pointers || [];
  if (currPtrs.length > 0 && nextPtrs.length > 0) {
    const moved: string[] = [];
    for (const np of nextPtrs) {
      const cp = currPtrs.find((p) => p.label === np.label);
      if (cp && cp.index !== np.index) {
        const dir = np.index > cp.index ? '→' : '←';
        moved.push(`${np.label} moves ${dir} to [${np.index}]`);
      }
    }
    if (moved.length > 0) {
      const correct = moved[0];
      const candidates = new Set<string>([correct]);
      for (const np of nextPtrs) {
        candidates.add(`${np.label} moves → to [${np.index + 1}]`);
        if (np.index > 0) candidates.add(`${np.label} moves ← to [${np.index - 1}]`);
      }
      candidates.add('All pointers stay at current indices');
      const options = Array.from(candidates).slice(0, 4);
      if (!options.includes(correct)) options[0] = correct;

      return {
        prompt: 'Predict the next pointer transition:',
        options: options.sort(),
        correctOption: correct,
        explanation: nextStep.title,
      };
    }
  }

  // 2. Stack / Queue operation prediction
  if (currentStep.stackQueueState && nextStep.stackQueueState) {
    const prevLen = currentStep.stackQueueState.items.length;
    const nextLen = nextStep.stackQueueState.items.length;
    const label = currentStep.stackQueueState.type === 'queue' ? 'Queue' : 'Stack';
    const correct =
      nextLen > prevLen
        ? `Push / Enqueue (${prevLen} → ${nextLen})`
        : nextLen < prevLen
        ? `Pop / Dequeue (${prevLen} → ${nextLen})`
        : `Inspect without size change (${nextLen})`;
    return {
      prompt: `What happens to the ${label} on the next step?`,
      options: [
        `Push / Enqueue (${prevLen} → ${nextLen})`,
        `Pop / Dequeue (${prevLen} → ${nextLen})`,
        `Inspect without size change (${nextLen})`,
      ].filter((v, idx, arr) => arr.indexOf(v) === idx),
      correctOption: correct,
      explanation: nextStep.title,
    };
  }

  // 3. Variable change prediction
  const currVars = currentStep.variables || {};
  const nextVars = nextStep.variables || {};
  for (const key of Object.keys(nextVars)) {
    if (key in currVars && String(currVars[key]) !== String(nextVars[key])) {
      const correct = `${key} = ${String(nextVars[key])}`;
      const options = [
        correct,
        `${key} stays ${String(currVars[key])}`,
      ];
      if (typeof nextVars[key] === 'number') {
        options.push(`${key} = ${Number(nextVars[key]) + 1}`);
        options.push(`${key} = ${Math.max(0, Number(nextVars[key]) - 1)}`);
      }
      return {
        prompt: `What becomes the value of "${key}" next?`,
        options: Array.from(new Set(options)).slice(0, 4),
        correctOption: correct,
        explanation: nextStep.title,
      };
    }
  }

  // 4. Fallback step title prediction
  const correct = nextStep.title;
  return {
    prompt: 'Predict what happens on the next step:',
    options: [
      correct,
      'Terminate early and return default fallback',
      'Reset traversal back to initial index',
    ],
    correctOption: correct,
    explanation: nextStep.description,
  };
}
