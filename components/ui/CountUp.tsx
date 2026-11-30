"use client";

import { useEffect, useRef, useState } from "react";
import { countAt, splitLeadingNumber } from "@/lib/count-up";

const DURATION_MS = 1200;

/**
 * A card value whose number counts up from 0 the first time it scrolls into view. The server
 * renders the final value, so crawlers, no-JS and reduced motion see it as it is.
 */
export function CountUp({ value }: { value: string }) {
  const parts = splitLeadingNumber(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(parts?.n ?? 0);
  const target = parts?.n;

  useEffect(() => {
    const el = ref.current;
    if (target === undefined || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const v = countAt(now - start, DURATION_MS, target);
          setN(v);
          if (v < target) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  if (!parts) return value;
  return (
    <span ref={ref}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {parts.prefix}
        <span className="font-pixel font-normal tabular-nums">{n}</span>
        {parts.suffix}
      </span>
    </span>
  );
}
