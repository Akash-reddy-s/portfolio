"use client";
import { profile } from "@/data/portfolio";
import { useNow } from "@/lib/useNow";

const { timeZone, reachable } = profile;
const hourIn = (d: Date) => Number(d.toLocaleString("en-GB", { timeZone, hour: "2-digit" }));

/** Live availability, worked out from the time where Akash is. */
export function Availability() {
  const now = useNow();
  const hour = now && hourIn(now);
  const awake = hour === null || (hour >= reachable.from && hour < reachable.to);
  const time = now?.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }) ?? "--:--";
  return (
    <p className="meta flex items-center gap-3 text-ink">
      <span className={`size-2.5 rounded-full ${awake ? "live-dot bg-mark ring-1 ring-black/40" : "border border-dim"}`} />
      {awake ? `Reachable now, ${time} in India` : `${time} in India, so email is best`}
    </p>
  );
}

export function Clock({ className }: { className?: string }) {
  const now = useNow();
  return (
    <time className={className} suppressHydrationWarning>
      {now?.toLocaleTimeString("en-GB", { timeZone }) ?? "--:--:--"}
    </time>
  );
}

/** Whole months since the first industry role. */
export function MonthsInIndustry() {
  const now = useNow();
  const { year, month } = profile.industrySince;
  return <>{now ? (now.getFullYear() - year) * 12 + now.getMonth() + 1 - month : "–"}</>;
}
