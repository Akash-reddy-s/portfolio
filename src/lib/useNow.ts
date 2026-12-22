"use client";
import { useEffect, useState } from "react";

/** Current time, ticking every second. Null on the server and first paint so hydration matches. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}
