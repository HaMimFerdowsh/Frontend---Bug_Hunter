import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Mascot from '../components/Mascot';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
      <Mascot state="error" label="Lost in orbit! Let's head back to base." />
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-widest text-[#F87171]">
          Error 404 // Lost in Orbit
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5F9]">
          This page drifted off the radar
        </h1>
        <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
          Byte-01 searched the whole star sector, but we couldn&apos;t find the page you&apos;re
          looking for.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-display font-semibold bg-[#4ADE80] text-[#0B0D12] hover:bg-[#34D399] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Code Editor
      </Link>
    </div>
  );
}
