'use client';

import React from 'react';
import type { PlatingLayer } from '@/types/recipes';

interface PlatingBlueprintProps {
  title: string;
  imageUrl: string;
  layers: PlatingLayer[];
  summary: string;
}

/** Visual layer-by-layer plating blueprint compared side-by-side against the finished photo. */
export function PlatingBlueprint({
  title,
  imageUrl,
  layers,
  summary,
}: PlatingBlueprintProps) {
  return (
    <section id="emplatado" className="space-y-4 scroll-mt-24">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
          Presentación final
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif text-white mt-0.5">
          Emplatado capa por capa
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Arma desde la base (Capa 1) hacia arriba para que el plato se sostenga firme, no se empape y se vea igual de brutal que la foto.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Layers Stack */}
        <div className="lg:col-span-7 bg-[#111114] border border-white/[0.08] rounded-2xl p-4 sm:p-6 space-y-3">
          {layers.map((layer) => (
            <div
              key={layer.order}
              className="rounded-xl bg-[#09090b] border border-white/[0.07] p-3.5 sm:p-4 flex items-start gap-3.5"
            >
              <div className="shrink-0 w-16 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-center">
                <div className="text-[10px] font-mono uppercase text-amber-300/80">Capa</div>
                <div className="text-sm font-mono font-bold text-amber-200">{layer.order}</div>
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-semibold text-white">
                    {layer.element}
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.07]">
                    {layer.placement}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {layer.visualNote}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Reference Photo */}
        <div className="lg:col-span-5 bg-[#111114] border border-white/[0.08] rounded-2xl overflow-hidden lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] bg-[#18181b]">
            <img
              src={imageUrl}
              alt={`Resultado final de ${title}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 text-[11px] font-mono px-2.5 py-1 rounded-full bg-black/75 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              📸 Resultado esperado
            </div>
          </div>
          <div className="p-4 sm:p-5 space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              Criterio de despacho
            </div>
            <p className="text-sm text-neutral-200 leading-relaxed">{summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
