"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Wind,
  Sun,
  Waves,
  Flame,
  Factory,
  Zap,
  Trophy,
  Target,
  SlidersHorizontal,
  CheckCircle2,
  Circle,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  Droplets,
  BookOpen,
  X,
} from "lucide-react";
import { GameHud, HudMetric } from "@/components/shared/GameHud";
import { CurricularTooltip } from "@/components/shared/CurricularTooltip";
import { ReportScreen, ScenarioSummary } from "@/components/shared/ReportScreen";
import { TitleScreen } from "@/components/shared/TitleScreen";
import { EnergiaScene } from "@/components/game/EnergiaScene";
import { MB1_T2_GLOSSARY } from "@/lib/glossary";

type WeatherMode =
  | "day_wind"
  | "night_calm"
  | "summer_drought"
  | "winter_peak";

type MissionId =
  | "descarbonizar"
  | "calmaria"
  | "seca"
  | "inverno"
  | "neutralidade"
  | "sandbox";

const MISSION_IDS: MissionId[] = [
  "descarbonizar",
  "calmaria",
  "seca",
  "inverno",
  "neutralidade",
];

const SHORT_LABELS: Record<MissionId, string> = {
  descarbonizar: "1. Carvão",
  calmaria: "2. Calmaria",
  seca: "3. Seca",
  inverno: "4. Inverno",
  neutralidade: "5. 2050",
  sandbox: "Livre",
};

interface SourceConfig {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  kind: "renewable" | "fossil";
  barColor: string;
  dotColor: string;
  maxOutput: number;
  costPer100: number;
  emissionsPer100: number;
  externalDep: boolean;
  conceptKey: keyof typeof MB1_T2_GLOSSARY;
  weatherMult: Record<WeatherMode, number>;
}

const SOURCES: SourceConfig[] = [
  {
    id: "eolica",
    name: "Eólica (Terra / Offshore)",
    shortName: "Eólica",
    tag: "Renovável · Intermitente",
    kind: "renewable",
    barColor: "bg-sky-500",
    dotColor: "bg-sky-400",
    maxOutput: 45,
    costPer100: 26,
    emissionsPer100: 0,
    externalDep: false,
    conceptKey: "intermitencia",
    weatherMult: {
      day_wind: 1,
      night_calm: 0.35,
      summer_drought: 0.8,
      winter_peak: 0.9,
    },
  },
  {
    id: "solar",
    name: "Solar Fotovoltaica",
    shortName: "Solar",
    tag: "Renovável · Só de dia",
    kind: "renewable",
    barColor: "bg-amber-400",
    dotColor: "bg-amber-400",
    maxOutput: 40,
    costPer100: 20,
    emissionsPer100: 0,
    externalDep: false,
    conceptKey: "fontes_renovaveis",
    weatherMult: {
      day_wind: 1,
      night_calm: 0,
      summer_drought: 1.15,
      winter_peak: 0.35,
    },
  },
  {
    id: "hidrica",
    name: "Hídrica / Albufeiras",
    shortName: "Hídrica",
    tag: "Renovável · Reserva limitada",
    kind: "renewable",
    barColor: "bg-cyan-500",
    dotColor: "bg-cyan-400",
    maxOutput: 35,
    costPer100: 24,
    emissionsPer100: 2,
    externalDep: false,
    conceptKey: "fontes_renovaveis",
    weatherMult: {
      day_wind: 1,
      night_calm: 1,
      summer_drought: 0.4,
      winter_peak: 1.15,
    },
  },
  {
    id: "geotermia",
    name: "Geotermia (Açores)",
    shortName: "Geotermia",
    tag: "Renovável · 24h (escala local)",
    kind: "renewable",
    barColor: "bg-emerald-500",
    dotColor: "bg-emerald-400",
    maxOutput: 20,
    costPer100: 22,
    emissionsPer100: 1,
    externalDep: false,
    conceptKey: "energia_geotermica",
    weatherMult: {
      day_wind: 1,
      night_calm: 1,
      summer_drought: 1,
      winter_peak: 1,
    },
  },
  {
    id: "gas",
    name: "Gás Natural (Sines)",
    shortName: "Gás",
    tag: "Fóssil · Reserva rápida",
    kind: "fossil",
    barColor: "bg-orange-500",
    dotColor: "bg-orange-400",
    maxOutput: 45,
    costPer100: 42,
    emissionsPer100: 36,
    externalDep: true,
    conceptKey: "dependencia_energetica",
    weatherMult: {
      day_wind: 1,
      night_calm: 1,
      summer_drought: 1,
      winter_peak: 1,
    },
  },
  {
    id: "carvao",
    name: "Carvão / Fuelóleo",
    shortName: "Carvão",
    tag: "Fóssil · Muito poluente",
    kind: "fossil",
    barColor: "bg-rose-500",
    dotColor: "bg-rose-400",
    maxOutput: 40,
    costPer100: 34,
    emissionsPer100: 62,
    externalDep: true,
    conceptKey: "combustiveis_fosseis",
    weatherMult: {
      day_wind: 1,
      night_calm: 1,
      summer_drought: 1,
      winter_peak: 1,
    },
  },
];

const WEATHER_INFO: Record<
  WeatherMode,
  { label: string; demand: number; desc: string }
> = {
  day_wind: {
    label: "Dia com Vento",
    demand: 100,
    desc: "Sol e vento disponíveis (procura: 100 MW).",
  },
  night_calm: {
    label: "Noite de Calmaria",
    demand: 90,
    desc: "Solar a 0 MW e eólica a 35% — escolhe bem entre Hídrica, Geotermia e Gás.",
  },
  summer_drought: {
    label: "Verão de Seca",
    demand: 105,
    desc: "Hídrica limitada a 40% por falta de água — aproveita o Solar (115%).",
  },
  winter_peak: {
    label: "Pico de Inverno",
    demand: 120,
    desc: "Procura alta (120 MW) e pouco sol — evita sobreprodução cara.",
  },
};

interface MissionConfig {
  id: MissionId;
  step?: string;
  label: string;
  context: string;
  hint: string;
  synthesis: string;
  weather: WeatherMode;
  initialLevels: Record<string, number>;
  nextId?: MissionId;
}

const MISSIONS: MissionConfig[] = [
  {
    id: "descarbonizar",
    step: "1/5",
    label: "Sem Carvão, Sem Desperdício",
    context:
      "Desliga o Carvão (0%) mantendo a cobertura ≥ 100% e o custo da rede Acessível.",
    hint: "Usa Eólica e Solar altas, completa apenas o necessário com Hídrica/Geotermia para não encarecer a rede.",
    synthesis:
      "Fechar o carvão reduz as emissões, mas ligar todas as fontes ao máximo gera sobreprodução cara. Gerir uma rede exige ajustar a oferta à procura.",
    weather: "day_wind",
    initialLevels: {
      eolica: 50,
      solar: 50,
      hidrica: 30,
      geotermia: 0,
      gas: 40,
      carvao: 80,
    },
    nextId: "calmaria",
  },
  {
    id: "calmaria",
    step: "2/5",
    label: "Noite de Calmaria",
    context:
      "Sem sol (0%) e pouco vento (35%), cobre os 90 MW sem apagar a rede, sem Carvão e com emissões ≤ 25%.",
    hint: "Ativa Hídrica e Geotermia a 100%, mantém Eólica ligada e usa cerca de 40%–50% de Gás Natural como reserva rápida.",
    synthesis:
      "Quando falham o sol e o vento ao mesmo tempo, as renováveis despacháveis podem não chegar — o gás natural funciona como rede de segurança temporária.",
    weather: "night_calm",
    initialLevels: {
      eolica: 60,
      solar: 100,
      hidrica: 40,
      geotermia: 20,
      gas: 20,
      carvao: 30,
    },
    nextId: "seca",
  },
  {
    id: "seca",
    step: "3/5",
    label: "Verão de Seca",
    context:
      "Albufeiras em baixo (Hídrica limitada a 40%). Garante cobertura ≥ 100%, dep. externa ≤ 20% e custo Acessível.",
    hint: "Sobe o Solar (rende 115% no verão) e a Eólica, usa a Geotermia e poupa na Hídrica e no Gás Natural.",
    synthesis:
      "Em anos de seca, a hídrica perde capacidade para proteger o caudal ecológico dos rios. O mix energético tem de ser flexível face ao clima.",
    weather: "summer_drought",
    initialLevels: {
      eolica: 50,
      solar: 50,
      hidrica: 90,
      geotermia: 20,
      gas: 60,
      carvao: 0,
    },
    nextId: "inverno",
  },
  {
    id: "inverno",
    step: "4/5",
    label: "Pico de Inverno",
    context:
      "Procura máxima (120 MW) e pouco sol. Cobre ≥ 100% com emissões ≤ 25%, sem Carvão e sem custo Proibitivo.",
    hint: "Sobe Eólica, Hídrica e Geotermia para 100%, mantém Solar ativo e usa apenas o Gás necessário para fechar os 120 MW.",
    synthesis:
      "Nos picos de inverno, nenhuma fonte isolada chega: combinar renováveis com um uso mínimo e controlado de gás evita apagões e faturas proibitivas.",
    weather: "winter_peak",
    initialLevels: {
      eolica: 60,
      solar: 40,
      hidrica: 60,
      geotermia: 40,
      gas: 90,
      carvao: 40,
    },
    nextId: "neutralidade",
  },
  {
    id: "neutralidade",
    step: "5/5",
    label: "Equilíbrio 2050",
    context:
      "Desafio final: cobertura ≥ 100%, dep. externa ≤ 15%, emissões ≤ 15% e custo Acessível.",
    hint: "Mantém Carvão a 0%, minimiza o Gás Natural e ajusta Eólica, Solar, Hídrica e Geotermia à medida exata dos 100 MW.",
    synthesis:
      "A transição energética real não é só 'ligar renováveis': é equilibrar sustentabilidade ambiental, segurança de abastecimento e custo económico.",
    weather: "day_wind",
    initialLevels: {
      eolica: 60,
      solar: 60,
      hidrica: 40,
      geotermia: 40,
      gas: 60,
      carvao: 20,
    },
    nextId: "sandbox",
  },
  {
    id: "sandbox",
    label: "Modo Livre",
    context:
      "Alterna entre os 4 cenários climáticos e testa os compromissos entre cobertura, custo, água e dependência.",
    hint: "Experimenta pôr a Hídrica a 100% durante vários ciclos e vê o nível das albufeiras a descer dentro do cartão dela.",
    synthesis:
      "Gerir energia em Portugal implica compromissos constantes entre clima, economia, dependência externa e proteção dos recursos hídricos.",
    weather: "day_wind",
    initialLevels: {
      eolica: 80,
      solar: 80,
      hidrica: 40,
      geotermia: 80,
      gas: 10,
      carvao: 0,
    },
  },
];

interface GoalCheck {
  label: string;
  done: boolean;
}

function playSuccessChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.08 + 0.35
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.36);
    });
  } catch {
    // Sem suporte ou áudio bloqueado
  }
}

export function EnergiaSim() {
  const [started, setStarted] = useState(false);
  const [missionId, setMissionId] = useState<MissionId>("descarbonizar");
  const [weather, setWeather] = useState<WeatherMode>(MISSIONS[0].weather);
  const [levels, setLevels] = useState<Record<string, number>>(
    MISSIONS[0].initialLevels
  );
  const [hydroReserve, setHydroReserve] = useState(100);
  const [showHint, setShowHint] = useState(false);
  const [showGlossary, setShowGlossary] = useState(false);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [holdProgress, setHoldProgress] = useState(0);

  const [isRunning, setIsRunning] = useState(true);
  const [showReport, setShowReport] = useState(false);

  const activeMission =
    MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];

  const selectMission = (id: MissionId) => {
    const cfg = MISSIONS.find((m) => m.id === id) ?? MISSIONS[0];
    setMissionId(id);
    setWeather(cfg.weather);
    setLevels({ ...cfg.initialLevels });
    setHydroReserve(cfg.weather === "summer_drought" ? 45 : 100);
    setShowHint(false);
    setHoldProgress(0);
  };

  const setLevel = (id: string, val: number) => {
    setLevels((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(100, val)),
    }));
  };

  const applyPreset = (preset: "no_fossil" | "all_renewable") => {
    if (preset === "no_fossil") {
      setLevels((prev) => ({ ...prev, gas: 0, carvao: 0 }));
    } else {
      setLevels({
        eolica: 100,
        solar: 100,
        hidrica: 100,
        geotermia: 100,
        gas: 0,
        carvao: 0,
      });
    }
  };

  const sim = useMemo(() => {
    const demand = WEATHER_INFO[weather].demand;
    let totalOutput = 0;
    let externalOutput = 0;
    let emissionsSum = 0;
    let totalCost = 0;

    const breakdown = SOURCES.map((s) => {
      const pct = levels[s.id] ?? 0;
      const isHydroEmpty = s.id === "hidrica" && hydroReserve <= 5;
      const effectiveMult = isHydroEmpty ? 0.1 : s.weatherMult[weather];
      const output =
        Math.round(s.maxOutput * (pct / 100) * effectiveMult * 10) / 10;

      totalOutput += output;
      if (s.externalDep) externalOutput += output;
      emissionsSum += s.emissionsPer100 * (pct / 100);
      totalCost += s.costPer100 * (pct / 100);
      return { ...s, pct, output, effectiveMult };
    });

    totalOutput = Math.round(totalOutput);
    totalCost = Math.round(totalCost);
    const coverage = Math.round((totalOutput / demand) * 100);
    const dependency =
      totalOutput > 0 ? Math.round((externalOutput / totalOutput) * 100) : 0;
    const emissions = Math.min(100, Math.round(emissionsSum));

    const costLabel =
      totalCost <= 110
        ? "Acessível"
        : totalCost <= 125
        ? "Caro"
        : "Proibitivo";
    const costStatus: "ok" | "warn" | "danger" =
      totalCost <= 110 ? "ok" : totalCost <= 125 ? "warn" : "danger";

    let checks: GoalCheck[] = [];
    if (missionId === "descarbonizar") {
      checks = [
        { label: "Carvão a 0%", done: (levels.carvao ?? 0) === 0 },
        { label: `Cobertura ≥ 100% (${coverage}%)`, done: coverage >= 100 },
        { label: `Custo Acessível (${costLabel})`, done: totalCost <= 110 },
      ];
    } else if (missionId === "calmaria") {
      checks = [
        { label: "Carvão a 0%", done: (levels.carvao ?? 0) === 0 },
        { label: `Cobertura ≥ 100% (${coverage}%)`, done: coverage >= 100 },
        { label: `Emissões ≤ 25% (${emissions}%)`, done: emissions <= 25 },
      ];
    } else if (missionId === "seca") {
      checks = [
        { label: `Cobertura ≥ 100% (${coverage}%)`, done: coverage >= 100 },
        {
          label: `Dep. ext. ≤ 20% (${dependency}%)`,
          done: dependency <= 20,
        },
        { label: `Custo Acessível (${costLabel})`, done: totalCost <= 110 },
      ];
    } else if (missionId === "inverno") {
      checks = [
        { label: "Carvão a 0%", done: (levels.carvao ?? 0) === 0 },
        { label: `Cobertura ≥ 100% (${coverage}%)`, done: coverage >= 100 },
        { label: `Emissões ≤ 25% (${emissions}%)`, done: emissions <= 25 },
        { label: `Custo não Proibitivo (${costLabel})`, done: totalCost <= 125 },
      ];
    } else if (missionId === "neutralidade") {
      checks = [
        { label: `Cobertura ≥ 100% (${coverage}%)`, done: coverage >= 100 },
        {
          label: `Dep. ext. ≤ 15% (${dependency}%)`,
          done: dependency <= 15,
        },
        { label: `Emissões ≤ 15% (${emissions}%)`, done: emissions <= 15 },
        { label: `Custo Acessível (${costLabel})`, done: totalCost <= 110 },
      ];
    }

    const checksAllDone =
      missionId !== "sandbox" &&
      checks.length > 0 &&
      checks.every((c) => c.done);

    return {
      demand,
      totalOutput,
      costLabel,
      costStatus,
      coverage,
      dependency,
      emissions,
      breakdown,
      checks,
      checksAllDone,
    };
  }, [levels, weather, missionId, hydroReserve]);

  useEffect(() => {
    if (!started || !isRunning || showReport) return;
    const id = window.setInterval(() => {
      setHydroReserve((prev) => {
        const hydroPct = levels.hidrica ?? 0;
        const delta =
          hydroPct >= 80
            ? -4
            : hydroPct >= 50
            ? -2
            : hydroPct <= 20
            ? 2
            : 0;
        return Math.max(0, Math.min(100, prev + delta));
      });

      if (sim.checksAllDone) {
        setHoldProgress((p) => Math.min(100, p + 40));
      } else {
        setHoldProgress((p) => Math.max(0, p - 40));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, isRunning, showReport, levels.hidrica, sim.checksAllDone]);

  const missionMet =
    Boolean(completed[missionId]) ||
    (sim.checksAllDone && holdProgress >= 100);

  useEffect(() => {
    if (sim.checksAllDone && holdProgress >= 100 && !completed[missionId]) {
      setCompleted((prev) => ({ ...prev, [missionId]: true }));
      playSuccessChime();
    }
  }, [sim.checksAllDone, holdProgress, missionId, completed]);

  const completedCount = MISSION_IDS.filter((id) => completed[id]).length;

  if (!started) {
    return (
      <TitleScreen
        title="ENERGIA"
        subtitle="Compromissos · Custo · Clima · Dependência Externa"
        description="Gere o despacho elétrico nacional de Portugal sem receitas mágicas: cada fonte tem vantagens e custos reais. Equilibra cobertura, fatura elétrica, reservas hídricas, emissões de CO₂ e dependência energética externa."
        features={[
          {
            title: "1. Decide com custos",
            description:
              "Pôr tudo a 100% encarece a rede; abusar da hídrica baixa o nível das albufeiras.",
          },
          {
            title: "2. Enfrenta o clima",
            description:
              "Supera noites de calmaria, verões de seca e picos de inverno sem apagões.",
          },
          {
            title: "3. Regista a evidência",
            description:
              "Gera o relatório final com nota de 0 a 20 e síntese causa-efeito.",
          },
        ]}
        onStart={() => setStarted(true)}
      />
    );
  }

  if (showReport) {
    const summary: ScenarioSummary[] = sim.breakdown.map((s) => ({
      id: s.id,
      title: s.name,
      rockType: s.tag,
      finalRunoffPct: s.pct,
      finalInfiltrationPct: Math.max(0, 100 - sim.emissions),
      riskLabel: `${s.output} MW`,
    }));

    return (
      <ReportScreen
        gameTitle="ENERGIA"
        results={summary}
        completedMissions={completedCount}
        totalMissions={MISSION_IDS.length}
        missionLog={MISSION_IDS.map((id) => ({
          id,
          label: SHORT_LABELS[id],
          done: Boolean(completed[id]),
        }))}
        synthesisNote={activeMission.synthesis}
        onBack={() => setShowReport(false)}
      />
    );
  }

  const metrics: [HudMetric, HudMetric, HudMetric] = [
    {
      label: "Cobertura",
      value: `${sim.coverage}%`,
      status: sim.coverage >= 100 ? "ok" : sim.coverage >= 85 ? "warn" : "danger",
    },
    {
      label: "Custo",
      value: sim.costLabel,
      status: sim.costStatus,
    },
    {
      label: "Emissões CO₂",
      value: `${sim.emissions}%`,
      status:
        sim.emissions <= 20 ? "ok" : sim.emissions <= 40 ? "warn" : "danger",
    },
  ];

  const getIcon = (id: string) => {
    switch (id) {
      case "eolica":
        return <Wind className="h-4 w-4 text-sky-400" />;
      case "solar":
        return <Sun className="h-4 w-4 text-amber-400" />;
      case "hidrica":
        return <Waves className="h-4 w-4 text-cyan-400" />;
      case "geotermia":
        return <Flame className="h-4 w-4 text-emerald-400" />;
      case "gas":
        return <Zap className="h-4 w-4 text-orange-400" />;
      default:
        return <Factory className="h-4 w-4 text-rose-400" />;
    }
  };

  const renewables = sim.breakdown.filter((s) => s.kind === "renewable");
  const fossils = sim.breakdown.filter((s) => s.kind === "fossil");
  const barScale = Math.max(sim.demand, sim.totalOutput);

  const renderSourceCard = (s: (typeof sim.breakdown)[number]) => {
    const isUnavailable = s.effectiveMult === 0;
    const isHighFossil = s.kind === "fossil" && s.pct >= 50;

    return (
      <div
        key={s.id}
        className={`rounded-2xl border px-3.5 py-2.5 space-y-2 transition ${
          isUnavailable
            ? "border-stone-800/60 bg-stone-900/45 opacity-60"
            : s.kind === "fossil" && s.pct > 0
            ? "border-rose-500/35 bg-stone-900/90"
            : "border-stone-800/80 bg-stone-900/85"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-950 border border-stone-800">
              {getIcon(s.id)}
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold leading-tight text-stone-100">
                  {s.name}
                </h3>
                {isHighFossil && (
                  <span className="rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-rose-300">
                    CO₂ alto
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400 mt-0.5 [&_button]:!text-stone-400 [&_button]:!border-stone-600/60 [&_button:hover]:!text-stone-200">
                <CurricularTooltip conceptKey={s.conceptKey} label={s.tag} />
              </p>
            </div>
          </div>

          <div className="text-right tabular-nums">
            <span
              className={`block text-sm font-bold leading-tight ${
                isUnavailable ? "text-stone-500" : "text-amber-300"
              }`}
            >
              {s.output} MW
            </span>
            <span className="block text-[10px] text-stone-500 mt-0.5">
              {isUnavailable ? "sem recurso" : `${s.pct}% ativa`}
            </span>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={10}
          value={s.pct}
          onChange={(e) => setLevel(s.id, Number(e.target.value))}
          className={`w-full cursor-pointer ${
            s.kind === "fossil" ? "accent-rose-500" : "accent-emerald-500"
          }`}
        />

        <div className="flex items-center justify-between text-[10px] text-stone-500 tabular-nums">
          <button
            type="button"
            onClick={() => setLevel(s.id, 0)}
            className="hover:text-stone-300"
          >
            Desligar (0%)
          </button>

          {s.id === "hidrica" ? (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                hydroReserve <= 25
                  ? "text-rose-400"
                  : hydroReserve <= 50
                  ? "text-amber-300"
                  : "text-cyan-300"
              }`}
            >
              <Droplets className="h-3 w-3" />
              Reserva: {hydroReserve}%
            </span>
          ) : (
            <span className={isUnavailable ? "text-rose-300 font-medium" : ""}>
              {isUnavailable
                ? "Indisponível (0%)"
                : `Disponibilidade: ${Math.round(s.effectiveMult * 100)}%`}
            </span>
          )}

          <button
            type="button"
            onClick={() => setLevel(s.id, 100)}
            className="hover:text-stone-300"
          >
            Máximo (100%)
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <GameHud
        metrics={metrics}
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        onReset={() => selectMission(missionId)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-3 pb-24 space-y-3">
        {/* Seletor de Missões (altura confortável min-h-[40px]) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MISSIONS.map((m) => {
            const active = m.id === missionId;
            const isDone = Boolean(completed[m.id]);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => selectMission(m.id)}
                className={`inline-flex shrink-0 sm:flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-amber-500 text-stone-950 font-semibold shadow-[0_0_16px_rgba(245,158,11,0.22)]"
                    : isDone
                    ? "bg-emerald-950/50 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-950/80"
                    : "bg-stone-900/90 text-stone-400 border border-stone-800/90 hover:border-stone-700 hover:text-stone-200"
                }`}
              >
                {m.id === "sandbox" ? (
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                ) : isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : null}
                <span>{SHORT_LABELS[m.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Card de Missão */}
        <div
          className={`relative overflow-hidden rounded-2xl border px-3.5 py-2.5 transition ${
            missionMet
              ? "border-emerald-500/40 bg-gradient-to-br from-emerald-950/40 via-stone-900/80 to-stone-950"
              : "border-stone-800/90 bg-gradient-to-br from-stone-900/95 via-stone-900/75 to-stone-950"
          }`}
        >
          <div
            className={`absolute inset-y-0 left-0 w-1 ${
              missionMet ? "bg-emerald-400" : "bg-amber-500"
            }`}
          />

          <div className="flex flex-col gap-2 pl-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-lg ${
                      missionMet
                        ? "bg-emerald-500/15 text-emerald-400 animate-pulse"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {missionMet ? (
                      <Trophy className="h-3.5 w-3.5" />
                    ) : (
                      <Target className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <h2 className="text-sm font-bold text-stone-100">
                    {activeMission.label}
                  </h2>
                  {activeMission.step && (
                    <span className="text-[11px] font-medium text-stone-500 tabular-nums">
                      {activeMission.step}
                    </span>
                  )}
                  <span className="hidden md:inline text-xs text-stone-400">
                    · {activeMission.context}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className={`inline-flex h-6 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition ${
                    showHint
                      ? "border-amber-500/50 bg-amber-500/15 text-amber-200"
                      : "border-stone-700/80 bg-stone-950/80 text-amber-300 hover:bg-stone-800"
                  }`}
                >
                  <Lightbulb className="h-3 w-3" />
                  {showHint ? "Fechar" : "Dica"}
                </button>
              </div>

              <p className="md:hidden text-xs leading-snug text-stone-400">
                {activeMission.context}
              </p>

              {showHint && (
                <p className="rounded-xl border border-amber-500/25 bg-amber-950/30 px-3 py-1.5 text-[11px] leading-relaxed text-amber-200">
                  {activeMission.hint}
                </p>
              )}

              {missionMet && (
                <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/35 px-3 py-1.5 text-[11px] leading-relaxed text-emerald-200">
                  {activeMission.synthesis}
                </p>
              )}

              {sim.checks.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sim.checks.map((chk, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-medium ${
                        chk.done
                          ? "border-emerald-500/40 bg-emerald-950/45 text-emerald-300"
                          : "border-amber-500/30 bg-amber-950/20 text-amber-200"
                      }`}
                    >
                      {chk.done ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Circle className="h-3 w-3 text-amber-400/70" />
                      )}
                      {chk.label}
                    </span>
                  ))}
                </div>
              )}

              {sim.checksAllDone && !missionMet && (
                <div className="pt-0.5 space-y-1">
                  <div className="flex justify-between text-[10px] font-medium text-emerald-300">
                    <span>A validar equilíbrio da rede…</span>
                    <span>{Math.round(holdProgress)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-950">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${holdProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {missionMet && activeMission.nextId && (
              <button
                type="button"
                onClick={() => selectMission(activeMission.nextId!)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-stone-950 transition hover:bg-emerald-400"
              >
                {activeMission.nextId === "sandbox"
                  ? "Modo Livre"
                  : "Próxima Missão"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Esquema Animado da Rede Elétrica */}
        <EnergiaScene
          weather={weather}
          eolicaPct={levels.eolica ?? 0}
          solarPct={levels.solar ?? 0}
          hidricaPct={levels.hidrica ?? 0}
          geotermiaPct={levels.geotermia ?? 0}
          gasPct={levels.gas ?? 0}
          carvaoPct={levels.carvao ?? 0}
          hydroReserve={hydroReserve}
          coverage={sim.coverage}
          costStatus={sim.costStatus}
        />

        {/* Painel de Cenário + Barra de Mix Empilhada */}
        <div className="rounded-2xl border border-stone-800/80 bg-stone-900/90 px-4 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">
                {WEATHER_INFO[weather].label}
              </span>
              <span className="text-stone-700">·</span>
              <span className="text-xs text-stone-300">
                {WEATHER_INFO[weather].desc}
              </span>
              <span className="text-[11px] [&_button]:!text-stone-400 [&_button]:!border-stone-600/60">
                <CurricularTooltip
                  conceptKey="neutralidade_carbonica"
                  label="Meta 2050"
                />
              </span>
            </div>

            <span
              className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                sim.dependency <= 20
                  ? "border-emerald-500/30 bg-emerald-950/35 text-emerald-300"
                  : sim.dependency <= 45
                  ? "border-amber-500/30 bg-amber-950/30 text-amber-200"
                  : "border-rose-500/35 bg-rose-950/35 text-rose-300"
              }`}
            >
              Dep. externa: {sim.dependency}%
            </span>
          </div>

          {missionId === "sandbox" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(WEATHER_INFO) as WeatherMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setWeather(mode)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      weather === mode
                        ? "border-amber-500 bg-amber-500/20 text-amber-200"
                        : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    {WEATHER_INFO[mode].label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset("no_fossil")}
                  className="rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1 text-[11px] font-medium text-stone-300 hover:border-rose-500/50 hover:text-rose-200"
                >
                  Desligar fósseis
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("all_renewable")}
                  className="rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1 text-[11px] font-medium text-stone-300 hover:border-emerald-500/50 hover:text-emerald-200"
                >
                  Renováveis 100%
                </button>
              </div>
            </div>
          )}

          {/* Barra empilhada com marca dos 100% */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-stone-400">
                Produção:{" "}
                <strong className="text-stone-100">{sim.totalOutput} MW</strong>
              </span>
              <span className="text-stone-400">
                Procura:{" "}
                <strong className="text-amber-300">{sim.demand} MW</strong>
              </span>
            </div>

            <div className="relative h-3 w-full overflow-hidden rounded-full bg-stone-950 flex">
              {sim.breakdown.map((s) => {
                if (s.output <= 0) return null;
                const widthPct = (s.output / barScale) * 100;
                return (
                  <div
                    key={s.id}
                    title={`${s.shortName}: ${s.output} MW`}
                    className={`h-full transition-all duration-300 ${s.barColor}`}
                    style={{ width: `${widthPct}%` }}
                  />
                );
              })}

              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_6px_rgba(255,255,255,0.7)]"
                style={{ left: `${(sim.demand / barScale) * 100}%` }}
                title={`Meta de procura: ${sim.demand} MW`}
              />
            </div>

            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-stone-400">
              {sim.breakdown.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${s.dotColor}`} />
                  {s.shortName}
                </span>
              ))}
            </div>
          </div>

          {sim.coverage < 100 && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-1.5 text-xs text-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>
                Risco de apagão! Faltam{" "}
                <strong>{sim.demand - sim.totalOutput} MW</strong> para cobrir a
                procura.
              </span>
            </div>
          )}

          {hydroReserve < 20 && (
            <div className="flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/35 px-3 py-1.5 text-xs text-cyan-200">
              <Droplets className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>
                Reserva hídrica crítica ({hydroReserve}%). Reduz a Hídrica para
                recuperar as albufeiras.
              </span>
            </div>
          )}
        </div>

        {/* Grupo 1: Renováveis */}
        <section className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/90 px-1">
            Fontes Renováveis (Endógenas)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {renewables.map(renderSourceCard)}
          </div>
        </section>

        {/* Grupo 2: Fósseis */}
        <section className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-rose-400/90 px-1">
            Combustíveis Fósseis (Importados)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {fossils.map(renderSourceCard)}
          </div>
        </section>
      </main>

      {/* Modal de Glossário */}
      {showGlossary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGlossary(false)}
        >
          <div
            className="w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-2xl border border-stone-700 bg-stone-900 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Glossário · Energia
              </h2>
              <button
                type="button"
                onClick={() => setShowGlossary(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-800 hover:text-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {Object.values(MB1_T2_GLOSSARY).map((entry) => (
                <div
                  key={entry.term}
                  className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-bold text-stone-100">
                      {entry.term}
                    </h3>
                    {entry.pageRef && (
                      <span className="text-[10px] text-stone-500 shrink-0">
                        {entry.pageRef}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-stone-400">
                    {entry.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-800/80 bg-stone-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2.5">
          <button
            type="button"
            onClick={() => setShowGlossary(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:bg-stone-800"
          >
            <BookOpen className="h-4 w-4 text-amber-400" />
            Glossário
          </button>

          <button
            type="button"
            onClick={() => setShowReport(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-amber-400"
          >
            <FileText className="h-4 w-4" />
            Concluir & Relatório
          </button>
        </div>
      </footer>
    </div>
  );
}
