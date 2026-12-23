'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface RecipesNavbarProps {
  subtitle?: string;
  recipesHref?: string;
}

/** Sticky navigation bar shared across the /recipes catalog, bases library, and detail views. */
export function RecipesNavbar({
  subtitle = 'Manual de Cocina',
  recipesHref = '/recipes',
}: RecipesNavbarProps) {
  const pathname = usePathname();
  const isBasesPage = pathname?.startsWith('/recipes/bases');
  const isRecipesCatalog = pathname === '/recipes' || (pathname?.startsWith('/recipes/') && !isBasesPage);

  return (
    <nav className="border-b border-white/[0.06] bg-[#0c0c0e]/85 backdrop-blur-xl px-4 sm:px-6 py-3.5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-serif font-bold text-lg shrink-0 hover:bg-amber-500/20 transition-colors"
            title="Volver al inicio"
          >
            B
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link href="/" className="font-semibold tracking-tight text-white text-base hover:text-amber-200 transition-colors">
                Bistro OS
              </Link>
              <span className="hidden sm:inline-block text-[11px] text-emerald-400 font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                {subtitle}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 text-xs overflow-x-auto">
          <Link
            href="/"
            className="hidden md:flex px-3 py-2 min-h-[40px] rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors items-center"
          >
            Inicio
          </Link>
          <Link
            href="/kiosk"
            className="px-3 py-2 min-h-[40px] rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors flex items-center shrink-0"
          >
            Kiosko
          </Link>
          <Link
            href="/kitchen"
            className="px-3 py-2 min-h-[40px] rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors flex items-center shrink-0"
          >
            Cocina
          </Link>
          <Link
            href={recipesHref}
            className={`px-3 py-2 min-h-[40px] rounded-lg font-medium flex items-center shrink-0 border transition-colors ${
              isRecipesCatalog
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            Platos
          </Link>
          <Link
            href="/recipes/bases"
            className={`px-3 py-2 min-h-[40px] rounded-lg font-medium flex items-center gap-1.5 shrink-0 border transition-colors ${
              isBasesPage
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.05]'
            }`}
          >
            <span>🥣</span>
            <span>Salsas & Bases</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
