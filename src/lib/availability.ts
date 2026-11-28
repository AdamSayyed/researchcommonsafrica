export type Availability = { start: string; end: string; zone: string };
export function parseAvailability(value: unknown): Availability[] {
  if (!Array.isArray(value) || value.length > 12)
    throw new Error("Choose up to 12 availability windows");
  return value
    .map((item) => {
      if (
        !item ||
        typeof item.start !== "string" ||
        typeof item.end !== "string" ||
        typeof item.zone !== "string"
      )
        throw new Error("Invalid availability");
      const start = new Date(item.start),
        end = new Date(item.end);
      if (
        !Number.isFinite(start.getTime()) ||
        !Number.isFinite(end.getTime()) ||
        end <= start ||
        end.getTime() - start.getTime() > 86400000
      )
        throw new Error("Invalid time range");
      new Intl.DateTimeFormat("en", { timeZone: item.zone });
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        zone: item.zone,
      };
    })
    .sort((a, b) => a.start.localeCompare(b.start));
}
