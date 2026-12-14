import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, GraduationCap, Compass, ArrowRight } from 'lucide-react';

const AUDIENCES = [
  {
    icon: GraduationCap,
    title: 'Students & Bootcamp Learners',
    description:
      'Stuck on a homework assignment at midnight? Get a clear explanation of why your code broke—not just a wall of red error text.',
  },
  {
    icon: Compass,
    title: 'Self-Taught Beginners',
    description:
      'Learning on your own is tough when a single missing bracket stops everything. BugBoundary acts like a patient study partner.',
  },
  {
    icon: Cpu,
    title: 'Hobbyists & Tinkerers',
    description:
      'Testing a quick script or learning a new language? Paste your snippet, spot the mistake, and keep building.',
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#131722] border border-white/10 rounded-2xl p-6 sm:p-10">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#4ADE80]">
            About // Who It&apos;s For
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5F9]">
            Friendly debugging for people just starting out
          </h1>
          <p className="text-[#94A3B8] leading-relaxed">
            Error messages are often written for experienced engineers, not for someone writing
            their first loop or function. BugBoundary translates confusing bugs into simple,
            everyday language—completely free, with no sign-up required.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-display font-semibold bg-[#4ADE80] text-[#0B0D12] hover:bg-[#34D399] transition-colors"
            >
              Try the Code Editor
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Hardware / Circuit Illustration */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-xs bg-[#0B0D12] border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center gap-3">
            <svg width="120" height="90" viewBox="0 0 120 90" fill="none" aria-hidden="true">
              <rect x="25" y="15" width="70" height="60" rx="8" fill="#131722" stroke="#334155" strokeWidth="2" />
              <rect x="40" y="30" width="40" height="30" rx="4" fill="#0B0D12" stroke="#4ADE80" strokeWidth="1.5" />
              <circle cx="60" cy="45" r="6" fill="#4ADE80" fillOpacity="0.8" />
              <path d="M10 30 H25 M10 45 H25 M10 60 H25" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <path d="M95 30 H110 M95 45 H110 M95 60 H110" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <p className="text-xs font-mono text-[#94A3B8]">
              100% Free • No Sign-Up • Beginner First
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {AUDIENCES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="bg-[#131722] border border-white/10 rounded-2xl p-6 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B0D12] border border-white/10 flex items-center justify-center text-[#4ADE80]">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#F1F5F9]">{item.title}</h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{item.description}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
