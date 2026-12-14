import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const OrbitCanvas = lazy(() => import('../components/OrbitCanvas'));

const STEPS = [
  {
    num: '01',
    title: 'Paste your code',
    description:
      'Drop your snippet into the editor and pick your language (Python, JavaScript, TypeScript, Java, C#, Go, C, or C++). No account or setup needed.',
  },
  {
    num: '02',
    title: 'Byte-01 scans for glitches',
    description:
      'Click "Find the bug". Our mission-control scanner checks your syntax, logic, and common beginner traps in seconds.',
  },
  {
    num: '03',
    title: 'Understand & copy the fix',
    description:
      'Read what went wrong in plain English, see the exact lines that changed, and copy the working code back into your project.',
  },
];

export default function HowItWorksPage() {
  const cardsRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !cardsRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.step-card', {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: cardsRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, cardsRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-[#131722] border border-white/10 rounded-2xl p-6 sm:p-10">
        <div className="md:col-span-7 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#4ADE80]">
            Flight Manual // 3 Simple Steps
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F1F5F9]">
            How BugBoundary works
          </h1>
          <p className="text-[#94A3B8] text-base max-w-xl leading-relaxed">
            Built for beginners who want clear answers instead of confusing compiler jargon.
            Here is how we help you get unstuck fast.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-display font-semibold bg-[#4ADE80] text-[#0B0D12] hover:bg-[#34D399] transition-colors"
            >
              Open the Editor
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="md:col-span-5">
          <Suspense
            fallback={
              <div className="h-[220px] flex items-center justify-center text-xs font-mono text-[#94A3B8]">
                Loading orbit view...
              </div>
            }
          >
            <OrbitCanvas />
          </Suspense>
        </div>
      </section>

      {/* 3 Numbered Editorial Cards */}
      <section ref={cardsRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STEPS.map((step) => (
          <article
            key={step.num}
            className="step-card bg-[#131722] border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-[#4ADE80]/40 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-4xl font-bold text-[#4ADE80]">{step.num}</span>
              <span className="w-8 h-8 rounded-lg bg-[#0B0D12] border border-white/10 flex items-center justify-center text-xs font-mono text-[#94A3B8]">
                SYS
              </span>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F1F5F9] mb-2">
                {step.title}
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{step.description}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
