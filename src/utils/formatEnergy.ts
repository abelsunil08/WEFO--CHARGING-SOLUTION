export function formatKwh(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)} kWh`;
}

export function formatKw(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} kW`;
}

export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatKm(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} km`;
}

export function formatTimeSec(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}
