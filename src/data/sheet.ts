import { jobs as fallbackJobs, type Job } from "./jobs";

// Web app URL of the Google Apps Script attached to the client's sheet (see docs/google-sheet-apps-script.js).
// Empty = not set up yet: openings come from jobs.ts and forms fall back to WhatsApp only.
export const SHEET_URL = process.env.NEXT_PUBLIC_SHEET_URL ?? "";

export type SheetPayload = {
  kind: "application" | "request" | "enquiry";
  name: string;
  phone: string;
  email?: string;
  role?: string;
  location?: string;
  experience?: string;
  preferredLocation?: string;
  company?: string;
  service?: string;
  positions?: string;
  message?: string;
  cv?: { name: string; type: string; base64: string };
};

// Hidden form field that people never see but spam bots fill in. A filled one is silently dropped.
export const HONEYPOT = "website";

// Sends a row to the sheet. Plain-text body keeps it a "simple" request, so the browser
// doesn't need a CORS preflight (Apps Script can't answer one).
export async function sendToSheet(payload: SheetPayload): Promise<void> {
  if (!SHEET_URL) throw new Error("Sheet not set up");
  const res = await fetch(SHEET_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60_000), // a 5 MB CV on a slow connection; never hang forever
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) throw new Error(data.error || "Could not save");
}

// How often the Jobs page re-reads the sheet: a new or removed row shows up within about a minute
const OPENINGS_REFRESH_SECONDS = 60;

// A row is hidden when its "Active" cell says no (No, N, False, Closed, Filled, 0). Blank counts as yes.
const isActive = (value = "") => !/^(no|n|false|closed|filled|0)$/i.test(value.trim());

// Server-side: reads the "Openings" tab of the client's Google Sheet.
// Without a sheet set up, the openings in jobs.ts are shown instead.
// With a sheet, a failed read on the live site throws on purpose: the Jobs page then keeps showing
// the last list it read successfully (and tries again on the next visit), rather than old jobs from jobs.ts.
// During a deploy's build there is no earlier list yet, so a failed read falls back to jobs.ts instead of
// failing the deploy; the live page then swaps in the sheet's openings within a minute.
export async function getOpenings(): Promise<Job[]> {
  if (!SHEET_URL) return fallbackJobs;
  try {
    return await readOpenings(SHEET_URL);
  } catch (err) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.warn("Openings sheet unreachable during build, using jobs.ts for now:", err);
    return fallbackJobs;
  }
}

async function readOpenings(url: string): Promise<Job[]> {
  const res = await fetch(url, { next: { revalidate: OPENINGS_REFRESH_SECONDS }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Openings sheet answered ${res.status}`);
  const data = (await res.json()) as { jobs?: Record<string, unknown>[] };
  if (!Array.isArray(data.jobs)) throw new Error("Openings sheet sent no job list");
  const text = (v: unknown) => String(v ?? "").trim();
  return data.jobs
    .filter((j) => text(j.title) && isActive(text(j.active)))
    .map((j) => ({
      title: text(j.title),
      location: text(j.location) || "India",
      region: /abroad/i.test(text(j.region)) ? "Abroad" : "India",
      type: text(j.type) || "Full time",
      experience: text(j.experience) || undefined,
      salary: text(j.salary) || undefined,
    }));
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
