import React, { useMemo } from 'react';

export type SupportedCodeLang = 'python' | 'typescript';

interface CodeBlockProps {
  code: string;
  language: SupportedCodeLang;
  highlightedLines?: number | number[];
  fadedLines?: number[];
  revealedFadedLines?: number[];
  onToggleFadedLine?: (lineNum: number) => void;
  showLineNumbers?: boolean;
  className?: string;
}

const PY_KEYWORDS = new Set([
  'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not',
  'and', 'or', 'is', 'None', 'True', 'False', 'break', 'continue', 'pass',
  'import', 'from', 'as', 'with', 'try', 'except', 'raise', 'lambda', 'yield',
  'nonlocal', 'global', 'del',
]);

const PY_BUILTINS = new Set([
  'len', 'range', 'enumerate', 'zip', 'min', 'max', 'sum', 'abs', 'sorted',
  'reversed', 'list', 'dict', 'set', 'tuple', 'int', 'float', 'str', 'bool',
  'ord', 'chr', 'map', 'filter', 'any', 'all', 'heapq', 'deque', 'defaultdict',
  'Counter', 'bisect', 'math', 'inf', 'TreeNode', 'ListNode', 'Node',
]);

const TS_KEYWORDS = new Set([
  'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while',
  'do', 'switch', 'case', 'default', 'break', 'continue', 'new', 'class',
  'interface', 'type', 'extends', 'implements', 'import', 'export', 'from',
  'true', 'false', 'null', 'undefined', 'of', 'in', 'typeof', 'instanceof',
  'void', 'this', 'throw', 'try', 'catch',
]);

const TS_TYPES = new Set([
  'number', 'string', 'boolean', 'any', 'unknown', 'never', 'Array', 'Map',
  'Set', 'Record', 'TreeNode', 'ListNode', 'Node', 'Math', 'Number', 'String',
  'Object', 'Infinity',
]);

interface Token {
  text: string;
  cls: string;
}

function tokenizeLine(line: string, language: SupportedCodeLang): Token[] {
  const tokens: Token[] = [];
  const keywords = language === 'python' ? PY_KEYWORDS : TS_KEYWORDS;
  const builtins = language === 'python' ? PY_BUILTINS : TS_TYPES;
  const commentPrefix = language === 'python' ? '#' : '//';

  let i = 0;
  const n = line.length;

  while (i < n) {
    // Line comment
    if (line.startsWith(commentPrefix, i)) {
      tokens.push({ text: line.slice(i), cls: 'text-[#6b7280] italic' });
      break;
    }

    // String literal ('...' or "...")
    if (line[i] === '"' || line[i] === "'" || (language === 'typescript' && line[i] === '`')) {
      const quote = line[i];
      let j = i + 1;
      while (j < n) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ text: line.slice(i, j), cls: 'text-[#a5f3fc]' });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < n && /[0-9a-fA-FxXbB._]/.test(line[j])) j++;
      tokens.push({ text: line.slice(i, j), cls: 'text-[#fbbf24]' });
      i = j;
      continue;
    }

    // Identifiers & keywords
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i;
      while (j < n && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (keywords.has(word)) {
        tokens.push({ text: word, cls: 'text-[#c084fc] font-medium' });
      } else if (builtins.has(word)) {
        tokens.push({ text: word, cls: 'text-[#38bdf8]' });
      } else if (line[j] === '(') {
        tokens.push({ text: word, cls: 'text-[#60a5fa]' });
      } else {
        tokens.push({ text: word, cls: 'text-[#ededed]' });
      }
      i = j;
      continue;
    }

    // Operators / punctuation
    if (/[=+\-*/%<>!&|^~?:]/.test(line[i])) {
      tokens.push({ text: line[i], cls: 'text-[#94a3b8]' });
      i++;
      continue;
    }

    // Whitespace & brackets
    let j = i + 1;
    while (j < n && !/[a-zA-Z0-9_"'`#/=+\-*/%<>!&|^~?:]/.test(line[j])) j++;
    tokens.push({ text: line.slice(i, j), cls: 'text-[#d4d4d8]' });
    i = j;
  }

  return tokens;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  highlightedLines,
  fadedLines,
  revealedFadedLines,
  onToggleFadedLine,
  showLineNumbers = true,
  className = '',
}) => {
  const activeLineSet = useMemo(() => {
    if (highlightedLines === undefined) return new Set<number>();
    return new Set(Array.isArray(highlightedLines) ? highlightedLines : [highlightedLines]);
  }, [highlightedLines]);

  const fadedSet = useMemo(() => new Set(fadedLines || []), [fadedLines]);
  const revealedSet = useMemo(() => new Set(revealedFadedLines || []), [revealedFadedLines]);

  const lines = useMemo(() => (code || '').replace(/\r\n/g, '\n').split('\n'), [code]);

  return (
    <div
      className={`rounded-lg bg-[#050505] border border-[#222222] overflow-x-auto visualizer-scroll ${className}`}
    >
      <pre className="py-3 font-mono text-xs leading-6 min-w-max">
        <code>
          {lines.map((line, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = activeLineSet.has(lineNum);
            const isFaded = fadedSet.has(lineNum) && !revealedSet.has(lineNum);
            const isRevealedCrux = fadedSet.has(lineNum) && revealedSet.has(lineNum);
            const leadingSpaces = line.match(/^\s*/)?.[0] || '';
            const tokens = isFaded ? [] : tokenizeLine(line, language);

            return (
              <div
                key={lineNum}
                className={`flex items-start px-3 transition-colors ${
                  isHighlighted
                    ? 'bg-[#0c1e38] border-l-2 border-[#38bdf8]'
                    : isRevealedCrux
                    ? 'bg-[#081a10] border-l-2 border-[#34d399]'
                    : 'border-l-2 border-transparent hover:bg-[#0d0d0d]'
                }`}
              >
                {showLineNumbers && (
                  <span
                    className={`select-none w-8 pr-3 text-right shrink-0 text-[11px] ${
                      isHighlighted
                        ? 'text-[#38bdf8] font-semibold'
                        : isRevealedCrux
                        ? 'text-[#34d399] font-semibold'
                        : 'text-[#52525b]'
                    }`}
                  >
                    {lineNum}
                  </span>
                )}
                {isFaded ? (
                  <span className="whitespace-pre inline-flex items-center">
                    <span>{leadingSpaces}</span>
                    <button
                      type="button"
                      onClick={() => onToggleFadedLine?.(lineNum)}
                      className="px-2 py-0.2 rounded bg-[#181307] hover:bg-[#29200b] text-[#fbbf24] border border-dashed border-[#d97706]/50 text-[11px] font-mono transition-colors"
                      title="Recall this crux line mentally, then click to reveal"
                    >
                      [ ? recall crux line {lineNum} — click to reveal ]
                    </button>
                  </span>
                ) : (
                  <span className="whitespace-pre">
                    {tokens.length === 0 ? ' ' : tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={tok.cls}>
                        {tok.text}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock;
