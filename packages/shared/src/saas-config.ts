/** Credit packs and pricing (USD strings for PayPal). */
export const CREDIT_PACKS = [
  { id: "pack_10", credits: 10, priceUsd: "9.99", label: "Starter — 10 credits" },
  { id: "pack_50", credits: 50, priceUsd: "39.99", label: "Growth — 50 credits" },
  { id: "pack_200", credits: 200, priceUsd: "129.99", label: "Agency — 200 credits" },
] as const;

export type CreditPackId = (typeof CREDIT_PACKS)[number]["id"];

export function packById(id: string) {
  return CREDIT_PACKS.find((p) => p.id === id);
}

export const DEFAULT_CREDITS_PER_RUN = 1;
export const DEFAULT_CREDITS_PER_OPTIMIZE = 2;
export const DEFAULT_SIGNUP_BONUS_CREDITS = 3;

/** Shown in UI while {@link isFreeModeFlag} is true. */
export const FREE_MODE_BETA_LABEL = "Free during beta";

/**
 * Worker `FREE_MODE` / web `NEXT_PUBLIC_FREE_MODE`. Defaults to **on** when unset so deploys need no new config.
 * Set to `0`, `false`, `off`, or `no` to re-enable billing.
 */
export function isFreeModeFlag(raw: string | undefined): boolean {
  const v = (raw ?? "").trim().toLowerCase();
  if (!v) return true;
  if (v === "0" || v === "false" || v === "off" || v === "no") return false;
  return true;
}
