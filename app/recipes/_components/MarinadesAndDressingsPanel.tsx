'use client';

import React from 'react';
import Link from 'next/link';
import type { SauceOrMarinade } from '@/types/recipes';

interface MarinadesAndDressingsPanelProps {
  doughs?: SauceOrMarinade[];
  marinades: SauceOrMarinade[];
  dressings: SauceOrMarinade[];
}

function SauceCard({ item }: { item: SauceOrMarinade }) {
  const isDough = item.kind === 'masa';
  const isMarinade = item.kind === 'adobo';
  const accentBorder = isDough
    ? 'border-orange-500/25 hover:border-orange-500/45'
    : isMarinade
    ? 'border-amber-500/25 hover:border-amber-500/45'
    : 'border-emerald-500/25 hover:border-emerald-500/45';
  const badgeStyle = isDough
    ? 'bg-orange-500/15 text-orange-300 border-orange-500/30'
    : isMarinade
    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  const badgeLabel = isDough
    ? '🥖 Masa artesanal'
    : isMarinade
    ? '🧂 Adobo / Marinado'
    : '🥣 Aderezo / Salsa';

  return (
    <article
      className={`rounded-2xl bg-[#111114] border ${accentBorder} p-5 space-y-4 transition-colors`}
    >
      {item.imageUrl && (
        <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#18181b] border border-white/[0.08]">
          <img
            src={item.imageUrl}
            alt={`Referencia visual de ${item.name}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badgeStyle}`}>
            {badgeLabel}
          </span>
          {item.restTime && (
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/[0.05] text-neutral-300 border border-white/[0.08]">
              ⏳ Reposo: {item.restTime}
            </span>
          )}
        </div>

        <h3 className="text-lg font-serif font-medium text-white">{item.name}</h3>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-400 font-mono">
          <span>Rendimiento: {item.yield}</span>
          {item.shelfLife && <span>Conservación: {item.shelfLife}</span>}
        </div>
      </div>

      {/* Ingredients */}
      <div className="rounded-xl bg-[#09090b] border border-white/[0.06] p-3.5 space-y-2">
        <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
          Ingredientes
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm">
          {item.ingredients.map((ing, idx) => (
            <li key={`${item.id}-ing-${idx}`} className="flex items-start justify-between gap-3">
              <span className="text-neutral-200">
                {ing.name}
                {ing.note && <span className="text-neutral-500"> ({ing.note})</span>}
              </span>
              <span className="font-mono text-amber-300/90 shrink-0 text-xs">{ing.amount}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
          Cómo prepararlo
        </div>
        <ol className="space-y-2">
          {item.steps.map((step, idx) => (
            <li key={`${item.id}-step-${idx}`} className="flex gap-2.5 text-xs sm:text-sm text-neutral-200 leading-relaxed">
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  isDough
                    ? 'bg-orange-500/20 text-orange-300'
                    : isMarinade
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Beginner Tip */}
      <div className="rounded-xl bg-amber-500/[0.07] border border-amber-500/20 p-3 text-xs text-amber-100/90 leading-relaxed">
        <strong className="text-amber-300">💡 Tip para principiantes: </strong>
        {item.beginnerTip}
      </div>
    </article>
  );
}

/** Side-by-side breakdown separating marinades (adobos) and sauces/dressings (aderezos). */
export function MarinadesAndDressingsPanel({
  doughs = [],
  marinades,
  dressings,
}: MarinadesAndDressingsPanelProps) {
  if (doughs.length === 0 && marinades.length === 0 && dressings.length === 0) {
    return null;
  }

  return (
    <section id="salsas" className="space-y-5 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-400">
            Sabor de la casa
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-white mt-0.5">
            {doughs.length > 0 ? 'Masas, adobos y salsas' : 'Adobos, marinados y aderezos'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Prepáralos antes de prender la sartén o el horno. Casi todos se pueden hacer con horas o días de anticipación y guardar en la nevera.
          </p>
        </div>
        <Link
          href="/recipes/bases"
          className="text-xs font-mono text-emerald-300 hover:text-emerald-200 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 shrink-0 self-start sm:self-auto transition-colors"
        >
          Ver todas en Salsas & Bases →
        </Link>
      </div>

      {doughs.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-mono uppercase tracking-wider text-orange-300 flex items-center gap-2">
            <span>🥖</span>
            <span>Masas Artesanales ({doughs.length})</span>
          </h3>
          <div className={`grid gap-4 ${doughs.length > 1 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
            {doughs.map((item) => (
              <SauceCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {marinades.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-amber-300 flex items-center gap-2">
              <span>🧂</span>
              <span>Adobos y Marinados ({marinades.length})</span>
            </h3>
            <div className="space-y-4">
              {marinades.map((item) => (
                <SauceCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}

        {dressings.length > 0 && (
          <div className={`space-y-4 ${marinades.length === 0 ? 'lg:col-span-2' : ''}`}>
            <h3 className="text-sm font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <span>🥣</span>
              <span>Aderezos y Salsas ({dressings.length})</span>
            </h3>
            <div
              className={`grid gap-4 ${
                marinades.length === 0 && dressings.length > 1
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {dressings.map((item) => (
                <SauceCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
