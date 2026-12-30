export function agencyInitial(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : "A";
}

export function formatRewriteDelta(delta: number): {
  label: string;
  tone: "gain" | "loss" | "flat";
} {
  const rounded = delta.toFixed(1);
  if (delta > 0) return { label: `+${rounded} composite lift`, tone: "gain" };
  if (delta < 0) return { label: `${rounded} composite lift`, tone: "loss" };
  return { label: "0.0 composite lift", tone: "flat" };
}