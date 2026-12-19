"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, FileText, Flame, Wind, Zap, Atom } from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";

export function EnergiaSim() {
  // Percentagens de contribuição no mix energético
  const [oilGas, setOilGas] = useState(55); // Importado (Sines / Gasoduto)
  const [coal, setCoal] = useState(15); // Importado e muito poluente
  const [renewables, setRenewables] = useState(25); // Solar / Eólica / Hídrica
  const [geothermal, setGeothermal] = useState(5); // Açores (máx. local, não transportável)
  const [nuclearDebate, setNuclearDebate] = useState(false); // Urânio / Nuclear (opção de cenário)

  const [priceShock, setPriceShock] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [showReport, setShowReport] = useState(false);

  // Ciclos dinâmicos de choques internacionais de preço
  useEffect(() => {
    if (!isRunning || showReport) return;
    const id = window.setInterval(() => {
      setTick((t) => {
        const next = t + 1;
        if (next % 12 === 0) setPriceShock((s) => !s);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, showReport]);

  const sim = useMemo(() => {
    const nuclearOutput = nuclearDebate ? 18 : 0;
    const totalSupply = oilGas + coal + renewables + geothermal + nuclearOutput;
    const deficit = Math.max(0, 100 - totalSupply);

    // Dependência externa = peso dos fósseis importados
    const importedShare = totalSupply > 0 ? ((oilGas + coal) / totalSupply) * 100 : 100;
    const dependency = Math.round(Math.min(100, Math.max(0, importedShare)));

    // Custo energético (sobe em choques petrolíferos/gás)
    const shockMult = priceShock ? 1.65 : 1;
    const costIndex = Math.round(
      oilGas * 1.1 * shockMult +
        coal * 0.9 * (priceShock ? 1.2 : 1) +
        renewables * 0.55 +
        geothermal * 0.45 +
        (nuclearDebate ? 1.3 * nuclearOutput : 0) +
        deficit * 1.4
    );

    // Emissões / impacte ambiental
    const impact = Math.round(
      Math.min(
        100,
        Math.max(
          0,
          oilGas * 0.8 + coal * 1.45 + geothermal * 0.25 + (nuclearDebate ? 18 : 0)
        )
      )
    );

    const depStatus: "ok" | "warn" | "danger" =
      dependency <= 45 ? "ok" : dependency <= 70 ? "warn" : "danger";
    const costStatus: "ok" | "warn" | "danger" =
      costIndex <= 85 ? "ok" : costIndex <= 120 ? "warn" : "danger";
    const impStatus: "ok" | "warn" | "danger" =
      impact <= 40 ? "ok" : impact <= 68 ? "warn" : "danger";

    return {
      totalSupply,
      deficit,
      dependency,
      costIndex,
      impact,
      depStatus,
      costStatus,
      impStatus,
    };
  }, [oilGas, coal, renewables, geothermal, nuclearDebate, priceShock]);

  if (showReport) {
    const summary: ScenarioSummary[] = [
      {
        id: "mix-energetico",
        title: `Mix Energético (${sim.totalSupply}% da procura)`,
        rockType: nuclearDebate ? "Com opção Nuclear (Urânio)" : "Sem Nuclear",
        finalRunoffPct: sim.dependency,
        finalInfiltrationPct: Math.max(0, 100 - sim.impact),
        riskLabel: `Custo ${sim.costIndex} | Impacte ${sim.impact}%`,
      },
    ];
    return (
      <ReportScreen
        gameTitle="ENERGIA"
        results={summary}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const metrics: [HudMetric, HudMetric, HudMetric] = [
    {
      label: "Dependência Ext.",
      value: `${sim.dependency}%`,
      status: sim.depStatus,
    },
    {
      label: "Custo Energético",
      value: `${sim.costIndex} pts`,
      status: sim.costStatus,
    },
    {
      label: "Impacte / GEE",
      value: `${sim.impact}%`,
      status: sim.impStatus,
    },
  ];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => {
          setOilGas(55);
          setCoal(15);
          setRenewables(25);
          setGeothermal(5);
          setNuclearDebate(false);
          setPriceShock(false);
          setTick(0);
        }}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-4 space-y-4">
        {priceShock && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              Choque internacional no petróleo e gás! A fatura energética dispara quando dependes de{" "}
              <CurricularTooltip conceptKey="recursos_exogenos" />.
            </span>
          </div>
        )}

        {/* Barra de Cobertura da Procura */}
        <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-200">
              Cobertura da Procura Nacional (Meta: 100%)
            </span>
            <span
              className={`font-bold tabular-nums ${
                sim.totalSupply >= 100 ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {sim.totalSupply}%
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-stone-800 flex">
            <div className="bg-rose-500 transition-all" style={{ width: `${Math.min(100, oilGas)}%` }} />
            <div className="bg-stone-500 transition-all" style={{ width: `${Math.min(100, coal)}%` }} />
            <div className="bg-sky-400 transition-all" style={{ width: `${Math.min(100, renewables)}%` }} />
            <div className="bg-emerald-400 transition-all" style={{ width: `${Math.min(100, geothermal)}%` }} />
            {nuclearDebate && <div className="bg-amber-400 transition-all" style={{ width: "18%" }} />}
          </div>
          {sim.deficit > 0 && (
            <p className="text-[11px] text-amber-300">
              Défice de {sim.deficit}% — o país tem de comprar energia de emergência mais cara.
            </p>
          )}
        </div>

        {/* Controlos do Mix Energético */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-stone-200 font-medium">
                <Flame className="h-4 w-4 text-rose-400" />
                Petróleo & Gás (Sines / Gasoduto)
              </span>
              <span className="font-bold text-rose-300 tabular-nums">{oilGas}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              value={oilGas}
              onChange={(e) => setOilGas(Number(e.target.value))}
              className="w-full accent-rose-500"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Importado (<CurricularTooltip conceptKey="combustiveis_fosseis" />). Vulnerável a choques.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-stone-200 font-medium">
                <Flame className="h-4 w-4 text-stone-400" />
                Carvão (Termoelétricas)
              </span>
              <span className="font-bold text-stone-300 tabular-nums">{coal}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={coal}
              onChange={(e) => setCoal(Number(e.target.value))}
              className="w-full accent-stone-400"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Minas nacionais encerradas; importação e emissões elevadas.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-stone-200 font-medium">
                <Wind className="h-4 w-4 text-sky-400" />
                Renováveis (<CurricularTooltip conceptKey="fer" label="Solar / Eólica / Hídrica" />)
              </span>
              <span className="font-bold text-sky-300 tabular-nums">{renewables}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={75}
              value={renewables}
              onChange={(e) => setRenewables(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Reduz dependência externa e emissões de GEE.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-stone-200 font-medium">
                <Zap className="h-4 w-4 text-emerald-400" />
                Açores (<CurricularTooltip conceptKey="geotermia" />)
              </span>
              <span className="font-bold text-emerald-300 tabular-nums">{geothermal}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              value={geothermal}
              onChange={(e) => setGeothermal(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
            <p className="mt-1 text-[11px] text-stone-500">
              Produz 24h/dia, mas não pode ser transportada para o continente (limite: 15%).
            </p>
          </div>
        </div>

        {/* Dilema do Urânio / Nuclear */}
        <button
          type="button"
          onClick={() => setNuclearDebate((v) => !v)}
          className={`w-full flex items-center justify-between rounded-2xl border p-3.5 text-left text-xs transition ${
            nuclearDebate
              ? "border-amber-500 bg-amber-500/15 text-amber-200"
              : "border-stone-800 bg-stone-900 text-stone-400"
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            <Atom className="h-4 w-4" />
            Ativar Central Nuclear (Urânio: +18% oferta, menos GEE, mas alto custo e risco de resíduos)
          </span>
          <span className="font-bold">{nuclearDebate ? "ATIVA" : "OFF"}</span>
        </button>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-stone-500 tabular-nums">Ciclo {tick}</span>
          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400 transition"
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </main>
    </div>
  );
}
