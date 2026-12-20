"use client";

import { ArrowRight } from "lucide-react";

interface FeatureItem {
  title: string;
  description: string;
}

interface TitleScreenProps {
  title: string;
  subtitle: string;
  description: string;
  features: FeatureItem[];
  onStart: () => void;
}

export function TitleScreen({
  title,
  subtitle,
  description,
  features,
  onStart,
}: TitleScreenProps) {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-stone-800 bg-stone-900/90 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            {subtitle}
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-stone-50">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-stone-400 pt-1">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {features.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl border border-stone-800 bg-stone-950/70 p-3.5 space-y-1"
            >
              <h2 className="text-xs font-bold text-amber-300">{f.title}</h2>
              <p className="text-[11px] leading-relaxed text-stone-400">
                {f.description}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 py-3.5 text-sm font-bold text-stone-950 transition hover:bg-amber-400"
        >
          Iniciar Simulação
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
