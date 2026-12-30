// All store dates are Asia/Kolkata, independent of the server's timezone.
export const TZ = "Asia/Kolkata";
const IST_OFFSET_MIN = 330;

/** YYYY-MM-DD in IST for the given instant. */
export function istDate(d: Date = new Date()): string {
  return new Date(d.getTime() + IST_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

/** Minutes since IST midnight for the given instant. */
export function istMinutes(d: Date = new Date()): number {
  const t = new Date(d.getTime() + IST_OFFSET_MIN * 60_000);
  return t.getUTCHours() * 60 + t.getUTCMinutes();
}

export function addDays(ymd: string, n: number): string {
  const d = new Date(ymd + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The UTC instant for an IST wall-clock date + "HH:mm". */
export function istToInstant(ymd: string, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10), h, m) - IST_OFFSET_MIN * 60_000);
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function fromMinutes(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** "12:00" -> "12:00 pm", "13:30" -> "1:30 pm" */
export function fmtTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayParts(ymd: string) {
  const d = new Date(ymd + "T00:00:00Z");
  return { weekday: WD[d.getUTCDay()], day: String(d.getUTCDate()).padStart(2, "0"), month: MO[d.getUTCMonth()], year: d.getUTCFullYear() };
}

/** "3 Dec 2026" */
export function fmtDate(ymd: string): string {
  const p = dayParts(ymd);
  return `${+p.day} ${p.month} ${p.year}`;
}
