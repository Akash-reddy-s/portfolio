// Three small loops, one per principle. Decorative: the heading beside each says the same thing.

const rows = ["4021 7730 1185 9042", "5512 0938 7741 2260", "8834 1907 ####  5573", "1290 6648 3301 7719", "9075 2216 8890 4132"];

/** A scan passes down columns of figures and flags the one that does not belong. */
function Scan() {
  return (
    <div className="vignette relative overflow-clip font-mono text-[clamp(0.8rem,1.15vw,1.05rem)] leading-[1.9] text-dim">
      {rows.map((r, i) => {
        const [before, after] = r.split("####");
        return (
          <div key={i} className="whitespace-pre">
            {before}
            {after !== undefined && <span className="flagged">-999</span>}
            {after}
          </div>
        );
      })}
      <span className="scanline" />
    </div>
  );
}

/** A claim is highlighted, then a line runs out to the source that supports it. */
function Cite() {
  return (
    <svg viewBox="0 0 300 130" className="vignette w-full">
      <g fill="none" stroke="var(--dim)" strokeWidth="5" opacity=".45">
        <path d="M4 18h150M4 40h34M4 62h132M4 84h110" />
      </g>
      <rect className="cite-mark" x="42" y="32" width="104" height="16" fill="var(--mark)" />
      <path className="cite-line" pathLength={1} d="M146 40C200 40 176 98 226 98" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
      <g className="cite-source">
        <rect x="226" y="82" width="70" height="32" fill="var(--ink)" />
        <text x="261" y="103" textAnchor="middle" fill="var(--bg)" fontSize="13" fontFamily="var(--font-jetbrains)">source</text>
      </g>
    </svg>
  );
}

/** Jobs queue up, the worker takes them one at a time, and they leave finished. */
function Queue() {
  return (
    <svg viewBox="0 0 300 130" className="vignette w-full">
      <path d="M0 88h300" stroke="var(--line-strong)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} className="job" style={{ animationDelay: `${i * -1}s`, "--i": i } as React.CSSProperties}>
          <rect x="-30" y="60" width="26" height="26" fill="var(--bg)" stroke="var(--ink)" strokeWidth="1.5" />
          <rect className="job-done" opacity={i > 2 ? 1 : 0} style={{ animationDelay: `${i * -1}s` }} x="-30" y="60" width="26" height="26" fill="var(--mark)" />
        </g>
      ))}
      <g className="worker">
        <path d="M150 8v34" stroke="var(--ink)" strokeWidth="1.5" />
        <path d="M134 42h32v10h-6v-4h-20v4h-6z" fill="var(--ink)" />
      </g>
    </svg>
  );
}

export const vignettes = [Scan, Cite, Queue];
