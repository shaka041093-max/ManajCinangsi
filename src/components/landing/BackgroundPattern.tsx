'use client';

import React from 'react';

export function BackgroundPattern() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      {/* 1. Base Canvas: Crisp Pure White (Light) / Deep Obsidian Midnight (Dark) */}
      <div className="absolute inset-0 bg-[#FFFFFF] dark:bg-[#070b10] pointer-events-none transition-colors duration-500" />

      {/* ─── 2. AMBIENT GLOW ORBS (SIANG VS MALAM) ─── */}
      <div className="block dark:hidden absolute bottom-[20%] left-1/2 -translate-x-1/2 w-[780px] max-w-[92vw] h-[400px] rounded-full bg-gradient-to-t from-cyan-100/35 via-sky-50/20 to-transparent blur-[120px] pointer-events-none" />
      <div className="hidden dark:block absolute bottom-[22%] left-1/2 -translate-x-1/2 w-[820px] max-w-[92vw] h-[420px] rounded-full bg-gradient-to-t from-cyan-500/10 via-sky-500/5 to-transparent blur-[140px] pointer-events-none" />

      {/* ─── 3. SUBTLE EDITORIAL GRID / CELESTIAL STARRY PATTERN ─── */}
      <div
        className="block dark:hidden absolute inset-0 opacity-[0.022] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#1e293b 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
        }}
      />
      <div
        className="hidden dark:block absolute inset-0 opacity-[0.038] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(56, 189, 248, 0.45) 1px, transparent 1px)`,
          backgroundSize: '38px 38px',
        }}
      />

      {/* ─── 4. SILUET POHON & PERSAWAHAN DESA CINANGSI (CSS BACKGROUND RINGAN TANPA KONFLIK LCP) ─── */}
      <div
        className="absolute bottom-0 left-0 right-0 w-full h-[54vh] sm:h-[62vh] lg:h-[72vh] max-h-[760px] pointer-events-none flex items-end justify-center overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to top, rgba(0,0,0,1) 50%, rgba(0,0,0,0.88) 78%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,1) 50%, rgba(0,0,0,0.88) 78%, rgba(0,0,0,0) 100%)',
        }}
      >
        <div
          className="block dark:hidden w-full h-full max-w-[2100px] mx-auto opacity-[0.14] bg-no-repeat bg-bottom bg-cover"
          style={{ backgroundImage: "url('/images/cinangsi-tree-silhouette-light.webp')" }}
        />
        <div
          className="hidden dark:block w-full h-full max-w-[2100px] mx-auto opacity-[0.13] bg-no-repeat bg-bottom bg-cover"
          style={{ backgroundImage: "url('/images/cinangsi-tree-silhouette-dark.webp')" }}
        />
      </div>

      {/* ─── 5. TRANSISI HALUS DASAR HORIZON (VIGNETTE KE FOOTER) ─── */}
      <div className="absolute bottom-0 inset-x-0 h-20 sm:h-28 bg-gradient-to-t from-white dark:from-[#070b10] to-transparent pointer-events-none" />
    </div>
  );
}
