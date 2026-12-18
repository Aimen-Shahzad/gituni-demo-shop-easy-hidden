// DEMO-VIOLATION D2: Unused utility file left behind after pricing migration (AR-DEAD-FILE).
export function calculateLegacyTierPrice(baseCents: number, tier: "bronze" | "silver" | "gold"): number {
  if (tier === "gold") {
    return Math.round(baseCents * 0.85);
  }
  if (tier === "silver") {
    return Math.round(baseCents * 0.92);
  }
  return baseCents;
}

export function estimateLegacyShipping(itemCount: number): number {
  if (itemCount <= 0) {
    return 0;
  }
  return itemCount >= 5 ? 0 : 799;
}
