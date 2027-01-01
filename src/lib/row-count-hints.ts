// Remembers only how many rows each list had last time (no records), so the
// next load can ask for every page at once instead of page after page.
const KEY = "ludu-row-counts";

type Counts = Record<string, number>;

function read(): Counts {
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Counts) : {};
  } catch {
    return {};
  }
}

export function getRowCountHints(): Counts {
  return read();
}

export function rememberRowCounts(counts: Counts) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...read(), ...counts }));
  } catch {
    // Storage can be unavailable (private mode); loading still works without hints.
  }
}
