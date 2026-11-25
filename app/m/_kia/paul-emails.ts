// Paul Reilly's "Your KU Training Session is Starting NOW" emails, read from the copies he CCs Andrew on
// (forwarded to andrew@autoknerd.com). Counts only, never addresses. One entry per class; a class Paul
// split across two emails is one entry with both sends added together.
// date = class date (ET), start = class start in ET as HHMM, sent = send time in ET as HHMM, people = To + Cc.
export type PaulEmail = { date: string; start: string; sent: string; people: number; emails: number };

export const PAUL_EMAILS: PaulEmail[] = [
  { date: "2026-09-17", start: "1300", sent: "1246", people: 10, emails: 1 },
  { date: "2026-11-20", start: "1100", sent: "1046", people: 20, emails: 1 },
  { date: "2026-11-20", start: "1300", sent: "1246", people: 8, emails: 1 },
  { date: "2026-11-20", start: "1500", sent: "1446", people: 24, emails: 1 },
  { date: "2026-11-23", start: "1100", sent: "1046", people: 59, emails: 2 },
  { date: "2026-11-23", start: "1300", sent: "1246", people: 20, emails: 1 },
  { date: "2026-11-23", start: "1500", sent: "1446", people: 14, emails: 1 },
  { date: "2026-11-24", start: "1100", sent: "1046", people: 26, emails: 1 },
  { date: "2026-11-24", start: "1300", sent: "1246", people: 46, emails: 1 },
  { date: "2026-11-24", start: "1500", sent: "1446", people: 10, emails: 1 },
];

/** From this date Paul emails every class, so a Paul class with no logged email is "unknown", not "no email". */
export const PAUL_EMAIL_START = "2026-11-20";
/** Last class date whose emails have been logged here. */
export const PAUL_EMAILS_THROUGH = PAUL_EMAILS.reduce((a, e) => (e.date > a ? e.date : a), "");

/** "11:00 AM" → "1100" */
export const hhmm = (t: string) => {
  const m = /(\d+):(\d+)\s*([AP])M/i.exec(t || "");
  if (!m) return "";
  let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12;
  return String(h).padStart(2, "0") + m[2];
};
/** "1246" → "12:46 PM" */
export const clock = (v: string) => { const h = +v.slice(0, 2); return `${h % 12 || 12}:${v.slice(2)} ${h >= 12 ? "PM" : "AM"}`; };

export const paulEmailFor = (date: string, time: string) => PAUL_EMAILS.find((e) => e.date === date && e.start === hhmm(time));

/** "yes" = emailed, "no" = before Paul started emailing every class, "unknown" = on/after that with nothing logged. */
export function paulEmailStatus(date: string, time: string): "yes" | "no" | "unknown" {
  if (paulEmailFor(date, time)) return "yes";
  return date < PAUL_EMAIL_START ? "no" : "unknown";
}
