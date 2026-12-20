"use client";

interface EnergiaSceneProps {
  weather: "day_wind" | "night_calm" | "summer_drought" | "winter_peak";
  eolicaPct: number;
  solarPct: number;
  hidricaPct: number;
  geotermiaPct: number;
  gasPct: number;
  carvaoPct: number;
  hydroReserve: number;
  coverage: number;
  costStatus: "ok" | "warn" | "danger";
}

export function EnergiaScene({
  weather,
  eolicaPct,
  solarPct,
  hidricaPct,
  geotermiaPct,
  gasPct,
  carvaoPct,
  hydroReserve,
  coverage,
  costStatus,
}: EnergiaSceneProps) {
  const isNight = weather === "night_calm";
  const isWinter = weather === "winter_peak";
  const isSummer = weather === "summer_drought";
  const blackoutRisk = coverage < 100;

  const skyTop = isNight
    ? "#050811"
    : isWinter
    ? "#172033"
    : isSummer
    ? "#261d17"
    : "#0c192c";
  const skyBottom = isNight
    ? "#0f172a"
    : isWinter
    ? "#0f172a"
    : isSummer
    ? "#1c1917"
    : "#1c1917";

  const auraColor =
    costStatus === "ok"
      ? "#10b981"
      : costStatus === "warn"
      ? "#f59e0b"
      : "#f43f5e";

  const windSpinDuration =
    eolicaPct <= 0 ? 0 : Math.max(0.75, 4.2 - (eolicaPct / 100) * 3.3);

  const waterHeight = Math.max(6, Math.round((hydroReserve / 100) * 38));
  const cityGlow = blackoutRisk ? "#f43f5e" : "#fbbf24";

  const renderFlow = (
    d: string,
    active: boolean,
    color: string,
    speed = "1.4s"
  ) => (
    <g>
      <path d={d} fill="none" stroke="#3f3f46" strokeWidth="1.5" opacity="0.65" />
      {active && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 18"
          opacity="0.9"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="24"
            to="0"
            dur={speed}
            repeatCount="indefinite"
          />
        </path>
      )}
    </g>
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-800/90 bg-stone-950 shadow-inner">
      <svg
        viewBox="0 0 900 215"
        preserveAspectRatio="xMidYMax slice"
        className="h-44 w-full sm:h-52 block select-none"
        role="img"
        aria-label="Esquema animado da rede elétrica nacional"
      >
        <defs>
          <linearGradient id="es-sky-v2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id="es-ground-v2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#292524" />
            <stop offset="100%" stopColor="#0c0a09" />
          </linearGradient>
          <radialGradient id="es-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="es-city-aura-v2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={auraColor} stopOpacity="0.38" />
            <stop offset="100%" stopColor={auraColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="es-water-v2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="es-geo-heat" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Céu de ponta a ponta */}
        <rect x="0" y="0" width="900" height="215" fill="url(#es-sky-v2)" />

        {/* Estrelas discretas à noite */}
        {isNight && (
          <g fill="#e2e8f0" opacity="0.55">
            <circle cx="65" cy="30" r="1.2" />
            <circle cx="140" cy="52" r="1" />
            <circle cx="310" cy="24" r="1.4" />
            <circle cx="420" cy="48" r="1" />
            <circle cx="560" cy="28" r="1.2" />
            <circle cx="690" cy="55" r="1" />
            <circle cx="820" cy="32" r="1.5" />
          </g>
        )}

        {/* Sol ou Lua */}
        {isNight ? (
          <g transform="translate(205, 42)">
            <circle r="16" fill="#e2e8f0" opacity="0.92" />
            <circle cx="6" cy="-4" r="15" fill={skyTop} />
          </g>
        ) : (
          <g transform="translate(205, 42)">
            <circle
              r={isSummer ? 52 : 38}
              fill="url(#es-sun-glow)"
              opacity={isWinter ? 0.35 : 0.9}
            />
            <circle
              r={isSummer ? 21 : 16}
              fill="#fbbf24"
              opacity={isWinter ? 0.45 : 0.95}
            />
          </g>
        )}

        {/* Nuvens leves no inverno / dia com vento */}
        {!isNight && !isSummer && (
          <g fill="#334155" opacity={isWinter ? 0.55 : 0.25}>
            <ellipse cx="610" cy="44" rx="46" ry="12" />
            <ellipse cx="635" cy="36" rx="28" ry="10" />
            <ellipse cx="115" cy="58" rx="34" ry="9" />
          </g>
        )}

        {/* Serra de fundo */}
        <path
          d="M0 158 Q 140 108 290 148 T 600 138 T 900 152 L 900 215 L 0 215 Z"
          fill="#171412"
        />

        {/* Chão frontal + linha de horizonte subtil */}
        <rect x="0" y="170" width="900" height="45" fill="url(#es-ground-v2)" />
        <line
          x1="0"
          y1="170"
          x2="900"
          y2="170"
          stroke="#44403c"
          strokeWidth="1"
          opacity="0.7"
        />

        {/* === LINHAS DE ENERGIA COM FLUXO ANIMADO === */}
        {renderFlow("M 88 128 Q 250 102 442 138", eolicaPct > 0, "#38bdf8", "1.3s")}
        {renderFlow(
          "M 195 148 Q 315 118 442 142",
          !isNight && solarPct > 0,
          "#fbbf24",
          "1.5s"
        )}
        {renderFlow(
          "M 310 146 Q 385 128 442 146",
          hidricaPct > 0 && hydroReserve > 5,
          "#22d3ee",
          "1.4s"
        )}
        {renderFlow("M 392 152 Q 418 142 442 148", geotermiaPct > 0, "#10b981", "1.6s")}
        {renderFlow("M 680 142 Q 610 118 558 142", gasPct > 0, "#fb923c", "1.2s")}
        {renderFlow("M 790 142 Q 670 112 558 146", carvaoPct > 0, "#f43f5e", "1.1s")}

        {/* === 1. EÓLICA === */}
        <g transform="translate(88, 170)">
          <line x1="0" y1="0" x2="0" y2="-76" stroke="#cbd5e1" strokeWidth="3.5" />
          <g transform="translate(0, -76)">
            <g>
              {windSpinDuration > 0 && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0"
                  to="360"
                  dur={`${windSpinDuration}s`}
                  repeatCount="indefinite"
                />
              )}
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-33"
                stroke="#f1f5f9"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="0"
                x2="28"
                y2="16"
                stroke="#f1f5f9"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <line
                x1="0"
                y1="0"
                x2="-28"
                y2="16"
                stroke="#f1f5f9"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </g>
            <circle r="4.5" fill={eolicaPct > 0 ? "#38bdf8" : "#64748b"} />
          </g>
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-sky-400 text-[11px] font-semibold"
          >
            Eólica {eolicaPct}%
          </text>
        </g>

        {/* === 2. SOLAR === */}
        <g transform="translate(195, 170)">
          <line x1="0" y1="0" x2="0" y2="-22" stroke="#94a3b8" strokeWidth="3" />
          <polygon
            points="-30,-20 30,-20 19,-42 -19,-42"
            fill={isNight || solarPct === 0 ? "#1e293b" : "#0369a1"}
            stroke={!isNight && solarPct > 0 ? "#fbbf24" : "#475569"}
            strokeWidth="1.8"
          />
          <line
            x1="-24"
            y1="-31"
            x2="24"
            y2="-31"
            stroke="#38bdf8"
            strokeWidth="0.9"
            opacity="0.65"
          />
          <line
            x1="0"
            y1="-20"
            x2="0"
            y2="-42"
            stroke="#38bdf8"
            strokeWidth="0.9"
            opacity="0.65"
          />
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-amber-400 text-[11px] font-semibold"
          >
            Solar {isNight ? "0%" : `${solarPct}%`}
          </text>
        </g>

        {/* === 3. HÍDRICA / BARRAGEM === */}
        <g transform="translate(298, 170)">
          <rect
            x="-34"
            y={-waterHeight}
            width="44"
            height={waterHeight}
            fill="url(#es-water-v2)"
            rx="2"
          />
          <line
            x1="-32"
            y1={-waterHeight + 2}
            x2="8"
            y2={-waterHeight + 2}
            stroke="#cffafe"
            strokeWidth="1.2"
            opacity="0.65"
          />
          <polygon points="8,0 24,0 18,-44 8,-44" fill="#78716c" />
          {hidricaPct > 0 && hydroReserve > 5 && (
            <path
              d="M16,-36 Q 28,-20 30,0"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="2.8"
              strokeDasharray="6 4"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="10"
                to="0"
                dur="0.7s"
                repeatCount="indefinite"
              />
            </path>
          )}
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-cyan-400 text-[11px] font-semibold"
          >
            Hídrica {hydroReserve}%
          </text>
        </g>

        {/* === 4. GEOTERMIA (perfil vulcânico) === */}
        <g transform="translate(392, 170)">
          <polygon
            points="-22,0 22,0 8,-28 -8,-28"
            fill="#064e3b"
            stroke="#10b981"
            strokeWidth="1.3"
          />
          <ellipse cx="0" cy="-2" rx="14" ry="5" fill="url(#es-geo-heat)" />
          {geotermiaPct > 0 && (
            <g>
              <circle cx="0" cy="-34" r="5" fill="#d1fae5" opacity="0.7">
                <animate
                  attributeName="cy"
                  values="-30;-56"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.7;0"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle cx="6" cy="-38" r="4" fill="#a7f3d0" opacity="0.6">
                <animate
                  attributeName="cy"
                  values="-34;-62"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.6;0"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          )}
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-emerald-400 text-[11px] font-semibold"
          >
            Geo {geotermiaPct}%
          </text>
        </g>

        {/* === CENTRO: CIDADE / REDE (EM DESTAQUE) === */}
        <g transform="translate(500, 170)">
          {/* Aura luminosa alargada */}
          <circle cx="0" cy="-48" r="95" fill="url(#es-city-aura-v2)" />

          {/* Base / avenida iluminada */}
          <rect
            x="-64"
            y="-4"
            width="128"
            height="4"
            rx="2"
            fill={auraColor}
            opacity="0.45"
          />

          {/* Skyline de 5 edifícios */}
          <rect
            x="-58"
            y="-36"
            width="18"
            height="36"
            rx="1"
            fill="#1f1d1b"
            stroke="#57534e"
            strokeWidth="1"
          />
          <rect
            x="-38"
            y="-58"
            width="20"
            height="58"
            rx="1"
            fill="#292524"
            stroke="#78716c"
            strokeWidth="1"
          />
          {/* Edifício central principal + antena */}
          <rect
            x="-15"
            y="-88"
            width="30"
            height="88"
            rx="2"
            fill="#292524"
            stroke={blackoutRisk ? "#f43f5e" : "#a8a29e"}
            strokeWidth="1.4"
          />
          <line
            x1="0"
            y1="-88"
            x2="0"
            y2="-104"
            stroke={blackoutRisk ? "#f43f5e" : "#d6d3d1"}
            strokeWidth="1.5"
          />
          <circle
            cx="0"
            cy="-106"
            r="2.5"
            fill={blackoutRisk ? "#f43f5e" : "#fbbf24"}
          >
            <animate
              attributeName="opacity"
              values="1;0.3;1"
              dur={blackoutRisk ? "0.8s" : "2s"}
              repeatCount="indefinite"
            />
          </circle>

          <rect
            x="18"
            y="-54"
            width="22"
            height="54"
            rx="1"
            fill="#292524"
            stroke="#78716c"
            strokeWidth="1"
          />
          <rect
            x="42"
            y="-32"
            width="16"
            height="32"
            rx="1"
            fill="#1f1d1b"
            stroke="#57534e"
            strokeWidth="1"
          />

          {/* Janelas */}
          <g fill={cityGlow}>
            {/* Prédio 1 (esq.) */}
            <rect
              x="-53"
              y="-28"
              width="4"
              height="5"
              opacity={blackoutRisk ? 0.2 : 0.85}
            />
            <rect
              x="-46"
              y="-28"
              width="4"
              height="5"
              opacity={blackoutRisk ? 0.15 : 0.7}
            />
            <rect
              x="-53"
              y="-16"
              width="4"
              height="5"
              opacity={blackoutRisk ? 0.2 : 0.8}
            />

            {/* Prédio 2 */}
            <rect
              x="-33"
              y="-48"
              width="4.5"
              height="6"
              opacity={blackoutRisk ? 0.2 : 0.95}
            />
            <rect
              x="-25"
              y="-48"
              width="4.5"
              height="6"
              opacity={blackoutRisk ? 0.15 : 0.85}
            />
            <rect
              x="-33"
              y="-34"
              width="4.5"
              height="6"
              opacity={blackoutRisk ? 0.25 : 0.9}
            />
            <rect
              x="-25"
              y="-34"
              width="4.5"
              height="6"
              opacity={blackoutRisk ? 0.2 : 0.75}
            />
            <rect
              x="-33"
              y="-20"
              width="4.5"
              height="6"
              opacity={blackoutRisk ? 0.2 : 0.85}
            />

            {/* Prédio central */}
            <rect
              x="-9"
              y="-76"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.25 : 0.95}
            />
            <rect
              x="3"
              y="-76"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.2 : 0.9}
            />
            <rect
              x="-9"
              y="-61"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.2 : 0.95}
            />
            <rect
              x="3"
              y="-61"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.25 : 0.85}
            />
            <rect
              x="-9"
              y="-46"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.15 : 0.9}
            />
            <rect
              x="3"
              y="-46"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.2 : 0.95}
            />
            <rect
              x="-9"
              y="-31"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.2 : 0.85}
            />
            <rect
              x="3"
              y="-31"
              width="6"
              height="7"
              opacity={blackoutRisk ? 0.15 : 0.8}
            />
            <rect
              x="-3"
              y="-14"
              width="6"
              height="10"
              opacity={blackoutRisk ? 0.25 : 0.9}
            />

            {/* Prédio 4 */}
            <rect
              x="23"
              y="-44"
              width="5"
              height="6"
              opacity={blackoutRisk ? 0.2 : 0.9}
            />
            <rect
              x="31"
              y="-44"
              width="5"
              height="6"
              opacity={blackoutRisk ? 0.15 : 0.8}
            />
            <rect
              x="23"
              y="-30"
              width="5"
              height="6"
              opacity={blackoutRisk ? 0.2 : 0.95}
            />
            <rect
              x="31"
              y="-30"
              width="5"
              height="6"
              opacity={blackoutRisk ? 0.25 : 0.85}
            />
            <rect
              x="23"
              y="-16"
              width="5"
              height="6"
              opacity={blackoutRisk ? 0.15 : 0.85}
            />

            {/* Prédio 5 (dir.) */}
            <rect
              x="47"
              y="-24"
              width="5"
              height="5"
              opacity={blackoutRisk ? 0.2 : 0.85}
            />
            <rect
              x="47"
              y="-13"
              width="5"
              height="5"
              opacity={blackoutRisk ? 0.15 : 0.75}
            />
          </g>

          {/* Pílula de destaque para o rótulo Rede */}
          <g transform="translate(0, 21)">
            <rect
              x="-44"
              y="-12"
              width="88"
              height="18"
              rx="9"
              fill={
                blackoutRisk
                  ? "#4c0519"
                  : costStatus === "ok"
                  ? "#064e3b"
                  : costStatus === "warn"
                  ? "#451a03"
                  : "#4c0519"
              }
              stroke={blackoutRisk ? "#f43f5e" : auraColor}
              strokeWidth="1"
            />
            <text
              x="0"
              y="1"
              textAnchor="middle"
              className={`text-[11px] font-bold ${
                blackoutRisk ? "fill-rose-300" : "fill-stone-100"
              }`}
            >
              {blackoutRisk ? "Apagão!" : `Rede ${coverage}%`}
            </text>
          </g>
        </g>

        {/* === 5. GÁS NATURAL === */}
        <g transform="translate(680, 170)">
          <rect
            x="-22"
            y="-26"
            width="44"
            height="26"
            fill="#44403c"
            rx="2"
            stroke="#78716c"
            strokeWidth="1"
          />
          <rect x="-8" y="-58" width="10" height="32" fill="#78716c" />
          {gasPct > 0 && (
            <>
              <circle
                cx="-3"
                cy="-64"
                r={gasPct >= 50 ? 9 : 6}
                fill="#fdba74"
                opacity="0.55"
              >
                <animate
                  attributeName="cy"
                  values="-60;-88"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.65;0"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle
                cx="3"
                cy="-70"
                r={gasPct >= 50 ? 7 : 5}
                fill="#fed7aa"
                opacity="0.45"
              >
                <animate
                  attributeName="cy"
                  values="-64;-92"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.5;0"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
              </circle>
            </>
          )}
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-orange-400 text-[11px] font-semibold"
          >
            Gás {gasPct}%
          </text>
        </g>

        {/* === 6. CARVÃO === */}
        <g transform="translate(790, 170)">
          <rect
            x="-27"
            y="-30"
            width="54"
            height="30"
            fill="#292524"
            stroke="#991b1b"
            strokeWidth="1.2"
            rx="2"
          />
          <rect x="-13" y="-66" width="12" height="36" fill="#57534e" />
          <rect x="6" y="-56" width="10" height="26" fill="#57534e" />
          {carvaoPct > 0 && (
            <>
              <circle
                cx="-7"
                cy="-72"
                r={carvaoPct >= 50 ? 12 : 8}
                fill="#71717a"
                opacity="0.7"
              >
                <animate
                  attributeName="cy"
                  values="-68;-104"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.75;0"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle
                cx="11"
                cy="-64"
                r={carvaoPct >= 50 ? 10 : 6}
                fill="#52525b"
                opacity="0.6"
              >
                <animate
                  attributeName="cy"
                  values="-60;-96"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.65;0"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle
                cx="-1"
                cy="-80"
                r={carvaoPct >= 50 ? 11 : 7}
                fill="#a1a1aa"
                opacity="0.45"
              >
                <animate
                  attributeName="cy"
                  values="-74;-110"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.5;0"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
            </>
          )}
          <text
            x="0"
            y="24"
            textAnchor="middle"
            className="fill-rose-400 text-[11px] font-semibold"
          >
            Carvão {carvaoPct}%
          </text>
        </g>
      </svg>
    </div>
  );
}
