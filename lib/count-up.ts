/** The first number in a card value, split from the text around it: "8 years" → 8 and " years". */
export function splitLeadingNumber(v: string): { prefix: string; n: number; suffix: string } | null {
  const m = /^(\D*?)(\d+)(.*)$/s.exec(v);
  if (!m) return null;
  return { prefix: m[1], n: Number(m[2]), suffix: m[3] };
}

/** The value shown `elapsedMs` into a count-up to `target`: eases out, whole numbers, stops at `target`. */
export function countAt(elapsedMs: number, durationMs: number, target: number): number {
  const t = Math.min(Math.max(elapsedMs / durationMs, 0), 1);
  return Math.round(target * (1 - (1 - t) ** 3));
}
