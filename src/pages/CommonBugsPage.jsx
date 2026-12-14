import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMMON_BUGS } from '../data/examples';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'c', label: 'C / C++ / Java' },
];

export default function CommonBugsPage() {
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const filteredBugs =
    filter === 'all' ? COMMON_BUGS : COMMON_BUGS.filter((b) => b.language === filter);

  function handleTryInEditor(bug) {
    navigate('/', {
      state: {
        code: bug.fullBuggyCode,
        language: bug.language,
      },
    });
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#4ADE80]">
          Field Guide // Learn
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5F9]">
          Common Beginner Bugs
        </h1>
        <p className="text-[#94A3B8] max-w-2xl">
          Every programmer runs into these early on. Spot the pattern, see the fix, or load any
          example straight into the editor.
        </p>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bugs by language">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f.id
                ? 'bg-[#4ADE80] text-[#0B0D12] font-semibold'
                : 'bg-[#131722] border border-white/10 text-[#94A3B8] hover:text-[#F1F5F9]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Bug Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBugs.map((bug) => (
          <article
            key={bug.id}
            className="bg-[#131722] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-[#F1F5F9]">{bug.title}</h2>
                <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-[#0B0D12] border border-white/10 text-[#4ADE80]">
                  {bug.languageLabel}
                </span>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{bug.summary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#0B0D12] border border-[#F87171]/30 rounded-xl p-3">
                <span className="block text-[11px] font-mono uppercase text-[#F87171] mb-1.5">
                  Before (Buggy)
                </span>
                <pre className="text-xs font-mono text-[#F1F5F9] whitespace-pre-wrap break-words">
                  <code>{bug.before}</code>
                </pre>
              </div>

              <div className="bg-[#0B0D12] border border-[#4ADE80]/30 rounded-xl p-3">
                <span className="block text-[11px] font-mono uppercase text-[#4ADE80] mb-1.5">
                  After (Fixed)
                </span>
                <pre className="text-xs font-mono text-[#F1F5F9] whitespace-pre-wrap break-words">
                  <code>{bug.after}</code>
                </pre>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleTryInEditor(bug)}
              className="self-start inline-flex items-center gap-1.5 text-sm font-medium text-[#4ADE80] hover:text-[#34D399] transition-colors cursor-pointer"
            >
              Try in Editor
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
