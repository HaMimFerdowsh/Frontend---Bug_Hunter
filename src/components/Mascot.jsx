import React from 'react';

/**
 * Byte-01: Friendly astro-bot mascot that reacts to editor states.
 * States: 'idle' | 'thinking' | 'caught' | 'error'
 */
export default function Mascot({ state = 'idle', label, className = '' }) {
  const statusLabels = {
    idle: 'Byte-01 is ready to scan your code',
    thinking: 'Byte-01 is scanning for bugs...',
    caught: 'Bug caught! Check the fix.',
    error: 'Transmission error. Try again.',
  };

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${className}`}
      role="status"
      aria-live="polite"
    >
      <div className={state === 'idle' ? 'animate-float-slow' : ''}>
        <svg
          width="64"
          height="64"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Antenna */}
          <line x1="40" y1="6" x2="40" y2="16" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <circle
            cx="40"
            cy="5"
            r="3.5"
            fill={state === 'error' ? '#F87171' : '#4ADE80'}
            className={state === 'thinking' ? 'animate-pulse' : ''}
          />

          {/* Helmet / Head */}
          <rect x="18" y="16" width="44" height="36" rx="14" fill="#131722" stroke="#334155" strokeWidth="2.5" />

          {/* Visor */}
          <rect x="24" y="23" width="32" height="20" rx="8" fill="#0B0D12" stroke="#1E293B" strokeWidth="1.5" />

          {/* Eyes based on state */}
          {state === 'idle' && (
            <>
              <circle cx="33" cy="33" r="3" fill="#4ADE80" />
              <circle cx="47" cy="33" r="3" fill="#4ADE80" />
            </>
          )}
          {state === 'thinking' && (
            <>
              <rect x="30" y="31.5" width="6" height="3" rx="1.5" fill="#4ADE80" className="animate-pulse" />
              <rect x="44" y="31.5" width="6" height="3" rx="1.5" fill="#4ADE80" className="animate-pulse" />
            </>
          )}
          {state === 'caught' && (
            <>
              <path d="M30 34 Q33 29 36 34" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M44 34 Q47 29 50 34" stroke="#4ADE80" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            </>
          )}
          {state === 'error' && (
            <>
              <path d="M30 30 L35 35 M35 30 L30 35" stroke="#F87171" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M45 30 L50 35 M50 30 L45 35" stroke="#F87171" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}

          {/* Body */}
          <rect x="25" y="54" width="30" height="18" rx="6" fill="#131722" stroke="#334155" strokeWidth="2" />
          <circle cx="40" cy="63" r="3.5" fill={state === 'error' ? '#F87171' : '#4ADE80'} fillOpacity="0.8" />

          {/* Bug Net & Caught Glitch Bug when state === 'caught' */}
          {state === 'caught' && (
            <g>
              <line x1="56" y1="58" x2="70" y2="34" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="70" cy="28" rx="7" ry="9" stroke="#4ADE80" strokeWidth="2" fill="#4ADE80" fillOpacity="0.12" />
              {/* Cute pixel glitch bug */}
              <rect x="67" y="25" width="6" height="6" rx="1.5" fill="#F87171" />
              <circle cx="68.5" cy="27" r="0.8" fill="#0B0D12" />
              <circle cx="71.5" cy="27" r="0.8" fill="#0B0D12" />
            </g>
          )}
        </svg>
      </div>

      <div className="text-xs text-[#94A3B8] max-w-[180px] leading-snug">
        <span className="block font-display font-semibold text-[#F1F5F9] tracking-tight">
          BYTE-01
        </span>
        {label || statusLabels[state]}
      </div>
    </div>
  );
}
