import "server-only";
import { createHash } from "node:crypto";
import { classResults, store } from "./store";

const SECRET = process.env.VERIFY_SECRET || "kalanso-demo";

export function bulletinCode(studentId: string, period: number, avg: number | null) {
  return createHash("sha256").update(`${SECRET}|${studentId}|${period}|${avg?.toFixed(2)}`).digest("base64url").slice(0, 10);
}

export function findBulletin(code: string) {
  const s = store();
  for (const c of s.classes) {
    const sc = s.schools.find((x) => x.id === c.schoolId)!;
    for (let p = 0; p <= sc.currentPeriod; p++) {
      for (const r of classResults(c.id, p)) {
        if (bulletinCode(r.student.id, p, r.avg) === code) return { school: sc, cls: c, period: p, result: r, size: classResults(c.id, p).length };
      }
    }
  }
  return null;
}
