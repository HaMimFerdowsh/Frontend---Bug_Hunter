import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Is BugBoundary really free?',
    a: 'Yes! There is no pricing, no checkout, and no sign-up required.',
  },
  {
    q: 'Which programming languages are supported?',
    a: 'The backend analyzer supports Python, JavaScript, TypeScript, Java, C#, Go, C, and C++.',
  },
  {
    q: 'Does the backend run or execute my code?',
    a: 'No. Your code is only parsed and analyzed statically—it is never executed or compiled, and source code is never logged.',
  },
  {
    q: 'Is there a limit on how much code I can paste?',
    a: 'Yes, the backend accepts snippets up to 20,000 characters.',
  },
  {
    q: 'Why did I get a connection or timeout error?',
    a: 'Check that the backend is online and that VITE_API_URL (or BASE_URL in src/config/api.js) points to the right address.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-mono uppercase tracking-widest text-[#4ADE80]">
          Help Center // FAQ
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5F9]">
          Frequently Asked Questions
        </h1>
        <p className="text-[#94A3B8]">
          Quick answers to common questions about using BugBoundary.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="bg-[#131722] border border-white/10 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-display font-semibold text-[#F1F5F9] hover:bg-white/5 transition-colors cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#94A3B8] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180 text-[#4ADE80]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm text-[#94A3B8] leading-relaxed border-t border-white/5 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
