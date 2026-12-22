import type { Diagram } from "@/data/portfolio";

// Schematics of how each project works, drawn on a shared 440x300 board.
// Hover on the surrounding .group runs the signal; the highlighter marks the result.

const mono = { fontFamily: "var(--font-jetbrains), monospace", fontSize: 12, fill: "currentColor" } as const;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 1 } as const;
const r = (n: number) => Math.round(n * 10) / 10; // same digits on server and client

function Mark(props: { x: number; y: number; width: number; height: number }) {
  return <rect {...props} fill="var(--mark)" />;
}

function Rag() {
  // A phyllotaxis spiral stands in for the vector space; the query sits off-centre.
  const dots = Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.39996;
    const d = 7.6 * Math.sqrt(i);
    return { x: r(232 + Math.cos(a) * d), y: r(140 + Math.sin(a) * d * 1.25) };
  });
  const query = { x: 258, y: 118 };
  const nearest = [...dots].sort((a, b) => Math.hypot(a.x - query.x, a.y - query.y) - Math.hypot(b.x - query.x, b.y - query.y)).slice(0, 4);
  return (
    <>
      <g {...line}>
        <path d="M28 50h84l20 20v160H28z" />
        <path d="M112 50v20h20" />
        <path d="M42 86h74M42 98h60M42 110h70" opacity=".55" />
        <path d="M42 128h76v36H42zM42 140h76M42 152h76M67 128v36M93 128v36" opacity=".8" />
        <path d="M42 180h76v36H42zM42 210l24-20 16 13 12-8 24 18" opacity=".8" />
      </g>
      <path {...line} className="flow" d="M136 140h26M304 140h26" />
      {dots.map((d) => (
        <circle key={`${d.x},${d.y}`} cx={d.x} cy={d.y} r={1.7} fill="currentColor" opacity={0.45} />
      ))}
      {nearest.map((d) => (
        <g key={`${d.x},${d.y}`}>
          <path {...line} d={`M${query.x} ${query.y}L${d.x} ${d.y}`} />
          <circle cx={d.x} cy={d.y} r={4.5} fill="var(--mark)" stroke="var(--mark-ink)" strokeWidth=".6" />
        </g>
      ))}
      <path {...line} strokeWidth={1.6} d={`M${query.x - 6} ${query.y}h12M${query.x} ${query.y - 6}v12`} />
      <g {...line}>
        <path d="M336 92h76M336 108h64M336 168h70M336 184h40" opacity=".55" />
      </g>
      <Mark x={333} y={121} width={82} height={34} />
      <g {...mono} fill="var(--mark-ink)">
        <text x={339} y={135}>answer,</text>
        <text x={339} y={149}>source</text>
      </g>
      <g {...mono}>
        <text x={28} y={262}>text, table, image</text>
        <text x={186} y={262}>vector search</text>
        <text x={336} y={262}>cited</text>
      </g>
    </>
  );
}

function Agent() {
  const tasks = [54, 114, 174, 234];
  const kept = new Set([0, 2, 3, 6, 7, 9, 10]);
  return (
    <>
      <g {...line}>
        <circle cx={40} cy={144} r={13} />
        {tasks.map((y) => (
          <g key={y}>
            <path d={`M53 144C90 144 84 ${y} 122 ${y}`} />
            <rect x={122} y={y - 9} width={46} height={18} />
          </g>
        ))}
        {tasks.flatMap((y, t) =>
          [-18, 0, 18].map((dy, i) => {
            const ok = kept.has(t * 3 + i);
            return (
              <g key={`${t}${i}`} opacity={ok ? 1 : 0.35}>
                <path d={`M168 ${y}C192 ${y} 192 ${y + dy} 216 ${y + dy}`} />
                <path d={ok ? `M226 ${y + dy}C286 ${y + dy} 270 144 326 144` : `M217 ${y + dy - 5}l10 10m0-10l-10 10`} className={ok ? "flow" : undefined} />
                {ok && <circle cx={221} cy={y + dy} r={4.5} />}
              </g>
            );
          }),
        )}
        <path d="M326 72h84v144h-84z" fill="var(--raise)" />
        <path d="M338 90h40M338 110h60M338 122h52M338 158h60M338 170h46M338 194h56" opacity=".6" />
      </g>
      <Mark x={334} y={133} width={68} height={15} />
      <text {...mono} fill="var(--mark-ink)" x={338} y={144.5}>[1][2][3]</text>
      <g {...mono}>
        <text x={20} y={284}>question</text>
        <text x={112} y={284}>sub-tasks</text>
        <text x={204} y={284}>sources</text>
        <text x={326} y={284}>report</text>
      </g>
    </>
  );
}

function Food() {
  const collections = ["users", "restaurants", "orders", "transactions"];
  return (
    <>
      <g {...line}>
        <rect x={26} y={24} width={86} height={150} rx={9} />
        <path d="M58 32h22" />
        <path d="M26 74h86M26 107h86M26 140h86" opacity=".4" />
        <rect x={26} y={198} width={122} height={66} rx={5} />
        <path d="M26 231h122" opacity=".4" />
        <path className="flow" d="M112 99C150 99 142 144 180 144M148 231C172 231 156 150 180 150" />
        <rect x={180} y={106} width={80} height={80} />
        <path className="flow" d="M260 146h34" />
      </g>
      <Mark x={27} y={74.5} width={84} height={32} />
      <g {...mono}>
        <text x={36} y={62}>discover</text>
        <text x={36} y={95} fill="var(--mark-ink)">order</text>
        <text x={36} y={128}>wallet</text>
        <text x={36} y={161}>feedback</text>
        <text x={36} y={219}>menu</text>
        <text x={36} y={252}>orders</text>
        <text x={193} y={142}>Django</text>
        <text x={193} y={159}>REST</text>
        <text x={26} y={284}>React: customer, operator</text>
        <text x={294} y={284}>MongoDB</text>
      </g>
      {collections.map((name, i) => (
        <g key={name}>
          <path {...line} d={`M294 ${50 + i * 50}h118v36h-118z`} />
          <text {...mono} x={304} y={72 + i * 50}>{name}</text>
        </g>
      ))}
    </>
  );
}

function Threat() {
  // The same samples in all three panels: threats cluster around one point, normal traffic surrounds it.
  const samples = Array.from({ length: 46 }, (_, i) => {
    const a = i * 2.39996;
    const d = 9.4 * Math.sqrt(i + 0.5);
    const x = 58 + Math.cos(a) * d * 0.92;
    const y = 92 + Math.sin(a) * d * 1.3;
    return { x: r(x), y: r(y), threat: Math.hypot(x - 72, (y - 78) * 0.8) < 25 + 5 * Math.sin(a * 3) };
  });
  const models = [
    { name: "Random Forest", d: "M44 50H60V42H90V54H102V96H94V110H56V100H44Z" },
    { name: "SVM", d: "M42 80C42 48 58 42 74 42S104 56 104 80 88 114 72 114 42 108 42 80Z" },
    { name: "Neural Net", d: "M45 74C40 54 56 48 66 44S88 38 96 52 108 74 102 90 92 112 78 110 58 114 50 102 50 92 45 74Z" },
  ];
  return (
    <>
      {models.map((m, i) => (
        <g key={m.name} transform={`translate(${14 + i * 142} 38)`}>
          <path d={m.d} fill="var(--mark)" />
          {m.name === "SVM" && <path {...line} strokeDasharray="3 4" transform="translate(73 78) scale(1.28) translate(-73 -78)" d={m.d} opacity=".7" />}
          <path {...line} strokeWidth={1.4} d={m.d} />
          <path {...line} d="M0 0h128v190H0z" opacity=".35" />
          {samples.map((s) =>
            s.threat ? (
              <path key={`${s.x},${s.y}`} d={`M${r(s.x - 3)} ${r(s.y - 3)}l6 6m0-6l-6 6`} stroke="var(--mark-ink)" strokeWidth={1.5} />
            ) : (
              <circle key={`${s.x},${s.y}`} cx={s.x} cy={s.y} r={2} fill="currentColor" opacity={0.6} />
            ),
          )}
          <text {...mono} x={0} y={214}>{m.name}</text>
        </g>
      ))}
      <text {...mono} x={14} y={284} opacity={0.7}>same samples, three boundaries</text>
    </>
  );
}

const diagrams: Record<Diagram, { Draw: () => React.ReactNode; label: string }> = {
  rag: { Draw: Rag, label: "A document's text, table and image become points in a vector space. A query finds its nearest points and returns an answer with its source." },
  agent: { Draw: Agent, label: "One question splits into four sub-tasks, each gathers sources, weak sources are dropped and the rest feed a cited report." },
  food: { Draw: Food, label: "Customer and operator interfaces call a Django REST API, which stores users, restaurants, orders and transactions in MongoDB." },
  threat: { Draw: Threat, label: "Illustration: the same samples separated by three decision boundaries, from a random forest, an SVM and a neural network." },
};

export function ProjectDiagram({ id, className }: { id: Diagram; className?: string }) {
  const { Draw, label } = diagrams[id];
  return (
    <svg viewBox="0 0 440 300" role="img" aria-label={label} className={className}>
      <Draw />
    </svg>
  );
}
