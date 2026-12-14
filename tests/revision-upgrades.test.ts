import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { execFileSync } from 'node:child_process';
import { INITIAL_PROBLEMS } from '../src/data/problems';
import { PATTERNS } from '../src/data/patterns';
import CodeBlock from '../src/components/ui/CodeBlock';
import SolutionTabs from '../src/components/problem/SolutionTabs';
import ProblemActions from '../src/components/problem/ProblemActions';
import ProblemStudyWorkspace from '../src/components/problem/ProblemStudyWorkspace';
import DashboardStats from '../src/components/dashboard/DashboardStats';
import { hasExactSimulator } from '../src/utils/simulators/registry';
import { ProgressStore } from '../src/utils/progress';
import {
  extractCruxLines,
  buildPatternChoices,
  buildStepPrediction,
} from '../src/utils/study/crux';
import { getTraceForProblem } from '../src/components/visualizer/traces';
import InterleavedPracticeMode from '../src/components/study/InterleavedPracticeMode';

describe('Revision UX & Study Workflow Upgrades', () => {
  it('provides reusable code templates for all 23 algorithmic patterns', () => {
    expect(PATTERNS.length).toBe(23);
    for (const pattern of PATTERNS) {
      expect(pattern.template, `Missing template on pattern ${pattern.slug}`).toBeDefined();
      expect(pattern.template?.title.trim().length).toBeGreaterThan(3);
      expect(pattern.template?.whenToUse.trim().length).toBeGreaterThan(10);
      expect(pattern.template?.watchOut.trim().length).toBeGreaterThan(10);
      expect(pattern.template?.python.trim().length).toBeGreaterThan(20);
      expect(pattern.template?.typescript.trim().length).toBeGreaterThan(20);
    }
  });

  it('populates Python bruteForce/optimal code and pitfalls for all 150 problems', () => {
    expect(INITIAL_PROBLEMS.length).toBe(150);
    const pythonBlocks: Array<{ label: string; code: string }> = [];
    for (const p of INITIAL_PROBLEMS) {
      expect(p.bruteForce.pythonCode, `Missing bruteForce.pythonCode on #${p.id}`).toBeTruthy();
      expect(p.optimal.pythonCode, `Missing optimal.pythonCode on #${p.id}`).toBeTruthy();
      expect(Array.isArray(p.pitfalls), `Missing pitfalls array on #${p.id}`).toBe(true);
      expect(p.pitfalls!.length, `Empty pitfalls on #${p.id}`).toBeGreaterThanOrEqual(2);
      pythonBlocks.push({ label: `bf-${p.id}`, code: p.bruteForce.pythonCode! });
      pythonBlocks.push({ label: `opt-${p.id}`, code: p.optimal.pythonCode! });
    }
    for (const pat of PATTERNS) {
      if (pat.template?.python) {
        pythonBlocks.push({ label: `pat-${pat.slug}`, code: pat.template.python });
      }
    }
    const pyScript = [
      'import sys, json, ast',
      'items = json.loads(sys.stdin.read())',
      'for item in items:',
      '    ast.parse(item["code"], filename=item["label"])',
      'print(f"OK:{len(items)}")',
    ].join('\n');
    const out = execFileSync('python', ['-c', pyScript], {
      input: JSON.stringify(pythonBlocks),
      encoding: 'utf8',
    });
    expect(out.trim()).toBe(`OK:${pythonBlocks.length}`);
  });

  it('renders CodeBlock with line numbers and highlighted lines', () => {
    const html = renderToString(
      React.createElement(CodeBlock, {
        code: 'def solve(nums):\n    return sum(nums)',
        language: 'python',
        highlightedLines: 2,
      })
    );
    expect(html).toContain('def');
    expect(html).toContain('return');
    expect(html).toContain('bg-[#0c1e38]');
    expect(html).toContain('>1<');
    expect(html).toContain('>2<');
  });

  it('renders SolutionTabs with Python/TS switcher when pythonCode is present', () => {
    const twoSum = INITIAL_PROBLEMS.find((p) => p.id === 1)!;
    const html = renderToString(
      React.createElement(SolutionTabs, {
        optimal: twoSum.optimal,
        bruteForce: twoSum.bruteForce,
        highlightedLines: 2,
      })
    );
    expect(html).toContain('Python');
    expect(html).toContain('TS');
    expect(html).toContain('Optimal Approach');
  });

  it('renders ProblemActions, ProblemStudyWorkspace, and DashboardStats via SSR without errors', () => {
    const containerProblem = INITIAL_PROBLEMS.find((p) => p.id === 11)!;

    const actionsHtml = renderToString(
      React.createElement(ProblemActions, {
        problemId: containerProblem.id,
        problemSlug: containerProblem.slug,
      })
    );
    expect(actionsHtml).toContain('Needs Review');
    expect(actionsHtml).toContain('Confident');
    expect(actionsHtml).toContain(`https://leetcode.com/problems/${containerProblem.slug}/`);

    const workspaceHtml = renderToString(
      React.createElement(ProblemStudyWorkspace, { problem: containerProblem })
    );
    expect(workspaceHtml).toContain('Blind Recall');
    expect(workspaceHtml).toContain('Try Custom Input');
    expect(workspaceHtml).not.toContain('NaN');

    const statsHtml = renderToString(
      React.createElement(DashboardStats, { problems: INITIAL_PROBLEMS })
    );
    expect(statsHtml).toContain('Revision Mastery');
    expect(statsHtml).toContain('Anchor Schemas');
    expect(statsHtml).toContain('5m Sprint');
    expect(statsHtml).toContain('Export');
    expect(statsHtml).toContain('Import');
  });

  it('accurately identifies dedicated custom simulators vs pattern engines', () => {
    expect(hasExactSimulator(1)).toBe(true);
    expect(hasExactSimulator(11)).toBe(true);
    expect(hasExactSimulator(909)).toBe(false);
  });

  it('persists confidence, notes, preferences, and JSON export/import in ProgressStore', () => {
    const store: Record<string, string> = {};
    const prevWindow = (globalThis as any).window;
    const prevStorage = (globalThis as any).localStorage;
    const prevCustomEvent = (globalThis as any).CustomEvent;

    (globalThis as any).CustomEvent = class MockEvent {
      type: string;
      constructor(type: string) { this.type = type; }
    };
    (globalThis as any).window = { dispatchEvent: () => true, addEventListener: () => {}, removeEventListener: () => {} };
    (globalThis as any).localStorage = {
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
    };

    try {
      ProgressStore.setConfidence(11, 'review');
      expect(ProgressStore.getConfidence(11)).toBe('review');
      expect(ProgressStore.getNeedsReviewIds()).toContain(11);
      expect(ProgressStore.isSolved(11)).toBe(false);

      ProgressStore.setConfidence(11, 'confident');
      expect(ProgressStore.isSolved(11)).toBe(true);
      expect(ProgressStore.getNeedsReviewIds()).not.toContain(11);

      ProgressStore.setNote(11, 'Move shorter wall inward');
      expect(ProgressStore.getNote(11)).toBe('Move shorter wall inward');

      ProgressStore.setPreferredLanguage('python');
      ProgressStore.setRecallMode(true);

      const exported = ProgressStore.exportStateJson();
      store['lc150_solved_problems'] = '[]';
      store['lc150_revision_meta'] = '{}';

      const res = ProgressStore.importStateJson(exported);
      expect(res.ok).toBe(true);
      expect(ProgressStore.isSolved(11)).toBe(true);
      expect(ProgressStore.getNote(11)).toBe('Move shorter wall inward');
      expect(ProgressStore.getPreferredLanguage()).toBe('python');
      expect(ProgressStore.getRecallMode()).toBe(true);

      // SM-2 spaced repetition & hypercorrection priority
      const now = 1_700_000_000_000;
      const easyMeta = ProgressStore.recordReview(1, 'easy', false, now);
      expect(easyMeta.intervalDays).toBe(21);
      expect(ProgressStore.isSolved(1)).toBe(true);

      const missMeta = ProgressStore.recordReview(15, 'again', true, now);
      expect(missMeta.intervalDays).toBe(1);
      expect(missMeta.hypercorrection).toBe(true);

      const due = ProgressStore.getDueIds([1, 11, 15], now + 2 * 24 * 60 * 60 * 1000);
      expect(due[0]).toBe(15); // Hypercorrection prioritized first
    } finally {
      (globalThis as any).window = prevWindow;
      (globalThis as any).localStorage = prevStorage;
      (globalThis as any).CustomEvent = prevCustomEvent;
    }
  });

  it('compresses all 150 problems into canonical Anchors and valid Deltas', () => {
    const byId = new Map(INITIAL_PROBLEMS.map((p) => [p.id, p]));
    const anchors = INITIAL_PROBLEMS.filter((p) => p.schemaRole === 'anchor');
    const deltas = INITIAL_PROBLEMS.filter((p) => p.schemaRole === 'delta');

    expect(anchors.length + deltas.length).toBe(150);
    expect(anchors.length).toBeGreaterThanOrEqual(23);

    for (const pat of PATTERNS) {
      expect(
        anchors.some((a) => a.pattern === pat.slug),
        `Pattern ${pat.slug} should have at least one Anchor problem`
      ).toBe(true);
    }

    for (const d of deltas) {
      expect(d.anchorId, `Delta #${d.id} missing anchorId`).toBeDefined();
      const targetAnchor = byId.get(d.anchorId!);
      expect(targetAnchor?.schemaRole, `Delta #${d.id} anchorId #${d.anchorId} must be an anchor`).toBe('anchor');
      expect(d.deltaNote?.trim().length, `Delta #${d.id} missing deltaNote`).toBeGreaterThan(10);
    }
  });

  it('extracts valid crux lines, pattern distractors, and step predictions', () => {
    for (const p of INITIAL_PROBLEMS) {
      const pyCrux = extractCruxLines(p.optimal.pythonCode!, 'python', 3);
      const tsCrux = extractCruxLines(p.optimal.code, 'typescript', 3);
      expect(pyCrux.length).toBeGreaterThanOrEqual(1);
      expect(tsCrux.length).toBeGreaterThanOrEqual(1);

      const choices = buildPatternChoices(p, PATTERNS);
      expect(choices.length).toBe(4);
      expect(choices.some((c) => c.slug === p.pattern)).toBe(true);
    }

    const p11 = INITIAL_PROBLEMS.find((p) => p.id === 11)!;
    const trace = getTraceForProblem(p11);
    const pred = buildStepPrediction(trace[0], trace[1]);
    expect(pred).not.toBeNull();
    expect(pred!.options).toContain(pred!.correctOption);
  });

  it('renders InterleavedPracticeMode via SSR cleanly', () => {
    const html = renderToString(
      React.createElement(InterleavedPracticeMode, {
        problems: INITIAL_PROBLEMS,
        patterns: PATTERNS,
      })
    );
    expect(html).toContain('Daily Due Queue');
    expect(html).toContain('5-Min Pattern Sprint');
    expect(html).toContain('25-Min Mock Pair');
    expect(html).not.toContain('NaN');
  });
});
