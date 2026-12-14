export type Mark = {
  key: string;
  subject: string;
  title: string;
  percentage: number;
  at: number;
  kind: "Quiz" | "Friday" | "Spelling" | "Lab";
  href: string;
};
export const grade = (pct: number) =>
  pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : pct >= 60 ? "D" : "F";
export function gradeBook(marks: Mark[]) {
  const best = new Map<string, Mark>();
  for (const m of marks) {
    const old = best.get(m.key);
    if (
      !old ||
      m.percentage > old.percentage ||
      (m.percentage === old.percentage && m.at > old.at)
    )
      best.set(m.key, m);
  }
  const bySubject = new Map<string, Mark[]>();
  for (const m of best.values()) {
    const list = bySubject.get(m.subject) ?? [];
    list.push(m);
    bySubject.set(m.subject, list);
  }
  const average = (list: Mark[]) =>
    Math.round(list.reduce((n, m) => n + m.percentage, 0) / list.length);
  return {
    average: best.size ? average([...best.values()]) : null,
    count: best.size,
    subjects: [...bySubject]
      .map(([name, items]) => ({
        name,
        items: items.sort((a, b) => b.at - a.at),
        pct: average(items),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    review: [...best.values()]
      .filter((m) => m.percentage < 70)
      .sort((a, b) => a.percentage - b.percentage),
  };
}
