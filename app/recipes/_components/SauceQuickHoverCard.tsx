'use client';

import React, { useId } from 'react';
import type { SauceOrMarinade } from '@/types/recipes';
import { usePopoverEnhancements } from '../_hooks/usePopoverEnhancements';

interface SauceQuickHoverCardProps {
  item: SauceOrMarinade;
  variant?: 'pill' | 'thumbnail';
  compactLabel?: string;
}

/**
 * Interactive hover/focus/tap quick-recipe preview card for sauces, marinades,
 * and house bases using Interest Invokers (`interestfor`) and `popover="hint"`.
 */
export function SauceQuickHoverCard({
  item,
  variant = 'pill',
  compactLabel,
}: SauceQuickHoverCardProps) {
  usePopoverEnhancements();

  const rawId = useId();
  const popoverId = `sauce-pop-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const isDough = item.kind === 'masa';
  const isMarinade = item.kind === 'adobo';

  const triggerAttrs = {
    interestfor: popoverId,
    popovertarget: popoverId,
    popovertargetaction: 'show',
  } as Record<string, string>;

  const popoverAttrs = {
    popover: 'hint',
  } as Record<string, string>;

  const closeAttrs = {
    popovertarget: popoverId,
    popovertargetaction: 'hide',
  } as Record<string, string>;

  const badgeTone = isDough
    ? 'bg-orange-500/20 text-orange-300 border-orange-500/35'
    : isMarinade
    ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35';
  const kindEmoji = isDough ? '🥖' : isMarinade ? '🧂' : '🥣';
  const kindLabel = isDough ? 'Masa' : isMarinade ? 'Adobo' : 'Aderezo';

  return (
    <span className={variant === 'thumbnail' ? 'block w-full' : 'inline-flex'}>
      <button
        type="button"
        aria-expanded="false"
        {...triggerAttrs}
        className={
          variant === 'thumbnail'
            ? 'group/sauce relative block w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#18181b] border border-white/[0.08] hover:border-amber-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 transition-all text-left cursor-pointer'
            : `group/sauce inline-flex items-center gap-2 min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#0c0c10] border ${
                isDough
                  ? 'border-orange-500/25 hover:border-orange-400/55'
                  : isMarinade
                  ? 'border-amber-500/25 hover:border-amber-400/55'
                  : 'border-emerald-500/25 hover:border-emerald-400/55'
              } text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 cursor-pointer`
        }
      >
        {variant === 'thumbnail' ? (
          <>
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={`Referencia visual de ${item.name}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover/sauce:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">
                {kindEmoji}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <span className="absolute bottom-2.5 left-2.5 right-2.5 inline-flex items-center justify-between gap-2 text-[11px] font-mono text-amber-200 bg-black/65 border border-white/10 backdrop-blur-sm px-2.5 py-1 rounded-lg">
              <span>⚡ Pasa el cursor o toca para receta rápida</span>
              <span className="text-white/70">↗</span>
            </span>
          </>
        ) : (
          <>
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt=""
                loading="lazy"
                className="w-7 h-7 rounded-lg object-cover border border-white/10 shrink-0"
              />
            ) : (
              <span className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-sm shrink-0">
                {kindEmoji}
              </span>
            )}
            <span className="flex flex-col leading-tight min-w-0">
              <span className="text-xs font-medium text-neutral-100 truncate max-w-[14rem]">
                {compactLabel || item.name}
              </span>
              <span
                className={`text-[10px] font-mono ${
                  isDough
                    ? 'text-orange-300/85'
                    : isMarinade
                    ? 'text-amber-300/85'
                    : 'text-emerald-300/85'
                }`}
              >
                {kindLabel}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="text-[11px] text-neutral-500 group-hover/sauce:text-amber-300 transition-colors pl-0.5"
            >
              ⚡
            </span>
          </>
        )}
      </button>

      <div id={popoverId} role="tooltip" {...popoverAttrs} className="sauce-hovercard">
        {/* Support Photo Header */}
        {item.imageUrl && (
          <div className="relative aspect-[16/10] bg-[#0b0b0e] overflow-hidden border-b border-white/[0.08]">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-transparent to-black/30" />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <span
                className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border backdrop-blur-md ${badgeTone}`}
              >
                {kindEmoji} {kindLabel}
              </span>
            </div>
            <button
              type="button"
              {...closeAttrs}
              aria-label={`Cerrar receta rápida de ${item.name}`}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 border border-white/15 text-neutral-200 hover:text-white hover:bg-black text-xs flex items-center justify-center backdrop-blur-md"
            >
              ✕
            </button>
          </div>
        )}

        {/* Quick Recipe Body */}
        <div className="p-3.5 space-y-3 text-left">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <h4 className="text-sm font-serif font-medium text-white leading-snug">
                {item.name}
              </h4>
              <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-neutral-400">
                <span className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.07]">
                  {item.yield}
                </span>
                {item.restTime && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-200 border border-amber-500/20">
                    ⏳ {item.restTime}
                  </span>
                )}
                {item.shelfLife && (
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/[0.07]">
                    ❄️ {item.shelfLife}
                  </span>
                )}
              </div>
            </div>
            {!item.imageUrl && (
              <button
                type="button"
                {...closeAttrs}
                aria-label={`Cerrar receta rápida de ${item.name}`}
                className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/10 text-neutral-300 hover:text-white text-xs flex items-center justify-center shrink-0"
              >
                ✕
              </button>
            )}
          </div>

          {/* Ingredients */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              Ingredientes clave
            </div>
            <div className="flex flex-wrap gap-1">
              {item.ingredients.map((ing, idx) => (
                <span
                  key={`${item.id}-q-ing-${idx}`}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-[#09090b] border border-white/[0.08] text-neutral-200"
                >
                  <span className="font-mono text-amber-300 mr-1">{ing.amount}</span>
                  {ing.name}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Steps */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              Receta rápida
            </div>
            <ol className="space-y-1.5">
              {item.steps.map((step, idx) => (
                <li
                  key={`${item.id}-q-step-${idx}`}
                  className="flex gap-2 text-[11px] text-neutral-200 leading-snug"
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 ${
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

          {/* Tip */}
          <div className="rounded-lg bg-amber-500/[0.08] border border-amber-500/20 p-2 text-[11px] text-amber-100/90 leading-snug">
            <strong className="text-amber-300">💡 </strong>
            {item.beginnerTip}
          </div>
        </div>
      </div>
    </span>
  );
}
