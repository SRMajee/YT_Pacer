/**
 * Parses an ISO 8601 duration string (e.g. "PT1H23M45S", "PT15M", "P0D", "P1DT2H")
 * into total integer seconds. Returns 0 for invalid or zero-length durations.
 */
export function parseIsoDuration(iso: string | undefined | null): number {
  if (!iso || typeof iso !== "string") return 0;

  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i.exec(iso.trim());
  if (!match) return 0;

  const days = Number.parseInt(match[1] ?? "0", 10);
  const hours = Number.parseInt(match[2] ?? "0", 10);
  const minutes = Number.parseInt(match[3] ?? "0", 10);
  const seconds = Number.parseInt(match[4] ?? "0", 10);

  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}
