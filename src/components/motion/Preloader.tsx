/** Counter and curtain, animated entirely in CSS (see .preloader in globals.css). */
export function Preloader() {
  return (
    <div className="preloader" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <i key={i} style={{ left: `${i * 25}%`, "--i": i } as React.CSSProperties} />
      ))}
      <b />
    </div>
  );
}
