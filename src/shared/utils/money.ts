export function formatCents(cents: number, currency = "USD"): string {
  const amount = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function applyPercentageDiscount(cents: number, percent: number): number {
  if (percent <= 0) {
    return cents;
  }
  const clamped = Math.min(percent, 100);
  return Math.round(cents * ((100 - clamped) / 100));
}
