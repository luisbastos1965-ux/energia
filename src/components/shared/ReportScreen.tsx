"use client";

import { ArrowLeft, CheckCircle2, Circle, Trophy } from "lucide-react";

export interface ScenarioSummary {
  id: string;
  title: string;
  rockType: string;
  finalRunoffPct: number;
  finalInfiltrationPct: number;
  riskLabel: string;
}

export interface MissionLogItem {
  id: string;
  label: string;
  done: boolean;
}

interface ReportScreenProps {
  gameTitle: string;
  results: ScenarioSummary[];
  completedMissions: number;
  totalMissions: number;
  missionLog: MissionLogItem[];
  synthesisNote: string;
  onBack: () => void;
}

export function ReportScreen({
  gameTitle,
  results,
  completedMissions,
  totalMissions,
  missionLog,
  synthesisNote,
  onBack,
}: ReportScreenProps) {
  const grade =
    totalMissions > 0
      ? Math.round((completedMissions / totalMissions) * 20)
      : 0;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Relatório Final · {gameTitle}
            </p>
            <h1 className="text-2xl font-black text-stone-50">
              Evidência da Simulação
            </h1>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-stone-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao jogo
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
            <span className="text-[11px] font-medium text-amber-300">
              Nota Estimada
            </span>
            <p className="mt-1 text-3xl font-black tabular-nums text-amber-400">
              {grade} / 20
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-4 sm:col-span-2 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-stone-100">
                {completedMissions} de {totalMissions} missões concluídas
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {missionLog.map((m) => (
                  <span
                    key={m.id}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium ${
                      m.done
                        ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                        : "border-stone-700 bg-stone-950 text-stone-400"
                    }`}
                  >
                    {m.done ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Circle className="h-3 w-3" />
                    )}
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/25 p-4 space-y-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Síntese Causa–Efeito
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">
            {synthesisNote}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-stone-800 bg-stone-900/80">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-800 bg-stone-950/70 text-[10px] uppercase tracking-wider text-stone-400">
              <tr>
                <th className="px-4 py-3">Fonte / Local</th>
                <th className="px-4 py-3">Tipologia</th>
                <th className="px-4 py-3 text-right">Ativação</th>
                <th className="px-4 py-3 text-right">Estado / Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/70">
              {results.map((r) => (
                <tr key={r.id} className="hover:bg-stone-800/40">
                  <td className="px-4 py-3 font-medium text-stone-100">
                    {r.title}
                  </td>
                  <td className="px-4 py-3 text-stone-400">{r.rockType}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-amber-300">
                    {r.finalRunoffPct}%
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-emerald-300">
                    {r.riskLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

