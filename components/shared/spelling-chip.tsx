import Link from "next/link";
import { AudioLines, CheckCircle2 } from "lucide-react";

export function SpellingChip({
  date,
  score,
}: {
  date: string;
  score?: number | null;
}) {
  const Icon = score == null ? AudioLines : CheckCircle2;
  const status = score == null ? "10 words" : score + "/10";
  return (
    <Link
      draggable={false}
      href={"/spelling?friday=" + date}
      title={"Friday spelling quiz · " + date + " · " + status}
      className="flex flex-wrap items-center gap-x-1 rounded border-l-2 border-teal-300 bg-teal-400/15 px-1 py-0.5 text-[10px] font-semibold text-teal-100 hover:bg-teal-400/30 focus-visible:outline-2"
    >
      <Icon size={11} aria-hidden />
      <span>Spelling quiz</span>
      <span className="text-teal-200">{status}</span>
    </Link>
  );
}
