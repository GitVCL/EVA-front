import React from 'react';

/** Símbolo do Agendapp: o "A" em traço grosso sobre amarelo. */
export const Simbolo: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <span className="ag-simbolo" style={{ width: size, height: size, borderRadius: size * 0.32 }} aria-hidden="true">
    <svg viewBox="0 0 32 32" fill="none" stroke="#14212b" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 27L16 5l10 22M10.5 19h11" />
    </svg>
  </span>
);

/** Ilustração do início: calendário com relógio. */
export const Calendario: React.FC = () => (
  <svg className="ag-arte" viewBox="20 16 164 146" aria-hidden="true">
    <rect x="30" y="34" width="118" height="112" rx="16" fill="#fff" />
    <path d="M30 50a16 16 0 0116-16h86a16 16 0 0116 16v14H30z" fill="#14212b" />
    <path d="M58 24v20M120 24v20" stroke="#ff6b4a" strokeWidth="8" strokeLinecap="round" />
    <g fill="#ffedab">
      <rect x="44" y="78" width="20" height="18" rx="5" />
      <rect x="72" y="78" width="20" height="18" rx="5" />
      <rect x="100" y="78" width="20" height="18" rx="5" />
      <rect x="44" y="106" width="20" height="18" rx="5" />
    </g>
    <rect x="72" y="106" width="20" height="18" rx="5" fill="#ff6b4a" />
    <circle cx="146" cy="126" r="32" fill="#ff6b4a" />
    <circle cx="146" cy="126" r="23" fill="#fff" />
    <path d="M146 112v15l10 6" stroke="#14212b" strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>
);
