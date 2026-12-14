import { useState, useEffect } from 'react';
import { Code2, Copy, Check, AlertTriangle, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import type { PatternTemplate } from '../../types/problem';
import { ProgressStore, type CodeLanguage } from '../../utils/progress';
import CodeBlock from '../ui/CodeBlock';

interface PatternTemplateCardProps {
  template: PatternTemplate;
}

export default function PatternTemplateCard({ template }: PatternTemplateCardProps) {
  const [lang, setLang] = useState<CodeLanguage>('python');
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    setLang(ProgressStore.getPreferredLanguage());
    return ProgressStore.subscribe(() => {
      setLang(ProgressStore.getPreferredLanguage());
    });
  }, []);

  const activeCode = lang === 'python' ? template.python : template.typescript;

  const handleLangChange = (next: CodeLanguage) => {
    setLang(next);
    ProgressStore.setPreferredLanguage(next);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(activeCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="rounded-xl bg-[#0a0a0a] border border-[#262626] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#0e0e0e] border-b border-[#222222]">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-accent-cyan" />
          <h2 className="text-sm font-semibold text-white font-sans">
            Reusable Template: {template.title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-0.5 rounded-lg bg-[#141414] border border-[#262626] text-[11px] font-mono">
            <button
              type="button"
              onClick={() => handleLangChange('python')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                lang === 'python'
                  ? 'bg-[#222222] text-white font-semibold'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              Python
            </button>
            <button
              type="button"
              onClick={() => handleLangChange('typescript')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                lang === 'typescript'
                  ? 'bg-[#222222] text-white font-semibold'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              TypeScript
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-text-muted hover:text-white bg-[#141414] border border-[#262626] transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="p-1 rounded-md text-text-muted hover:text-white hover:bg-[#1a1a1a] transition-colors"
            aria-label={isOpen ? 'Collapse template' : 'Expand template'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans">
            <div className="p-3 rounded-lg bg-[#0d1520] border border-[#17253b] flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan block mb-0.5">
                  When to reach for this
                </span>
                <p className="text-text-secondary leading-relaxed">{template.whenToUse}</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#1a1204] border border-[#3d2807] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent-amber block mb-0.5">
                  Common Gotcha
                </span>
                <p className="text-text-secondary leading-relaxed">{template.watchOut}</p>
              </div>
            </div>
          </div>

          <CodeBlock code={activeCode} language={lang} />
        </div>
      )}
    </section>
  );
}
