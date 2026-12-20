// Small replacements for moment: Intl ships with the browser and the runtime.

const dayMonth = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" });
const shortStamp = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
const relative = new Intl.RelativeTimeFormat("en-GB", { numeric: "auto" });

export function deliveryDay(from = new Date(), days = 2) {
  return dayMonth.format(new Date(from.getTime() + days * 86_400_000));
}

export function stamp(iso: string) {
  return shortStamp.format(new Date(iso));
}

export function ago(iso: string, now = Date.now()) {
  const mins = Math.round((new Date(iso).getTime() - now) / 60_000);
  if (Math.abs(mins) < 60) return relative.format(mins, "minute");
  const hours = Math.round(mins / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}
