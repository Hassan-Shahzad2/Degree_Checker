import type { Degree, Ledger, VerifResult } from "./data";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function stamp(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function randHex(len: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(Math.ceil(len / 2)));
  return "0x" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, len);
}

export async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return "0x" + Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const short = (h: string, head = 10, tail = 6) => (h.length > head + tail + 1 ? `${h.slice(0, head)}…${h.slice(-tail)}` : h);

export function download(name: string, content: string, mime = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toCSV(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}

/** Find a degree by its ID, its full hash, or a hash prefix of at least 10 characters. */
export function findDegree(ledger: Ledger, query: string): Degree | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return ledger.degrees.find(
    (d) => d.id.toLowerCase() === q || d.hash.toLowerCase() === q || (q.length >= 10 && q.startsWith("0x") && d.hash.toLowerCase().startsWith(q)),
  );
}

export function outcome(d: Degree | undefined): VerifResult {
  if (!d) return "fraud";
  return d.status === "revoked" ? "revoked" : "verified";
}

export const lookup = {
  student: (l: Ledger, id: string) => l.students.find((s) => s.id === id),
  uni: (l: Ledger, id: string) => l.universities.find((u) => u.id === id)?.name ?? "Unknown",
  emp: (l: Ledger, id: string) => l.employers.find((e) => e.id === id)?.name ?? "Unknown",
  actor: (l: Ledger, id: string) =>
    l.universities.find((u) => u.id === id)?.name ?? l.employers.find((e) => e.id === id)?.name ?? (id === "ADMIN" ? "Super Admin" : id),
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
