import type { ReactNode } from "react";

type Tone = "default" | "positive" | "negative";

interface Props {
  icon: ReactNode;
  label: string;
  value: string;
  tone?: Tone;
}

export function StatCard({ icon, label, value, tone = "default" }: Props) {
  const toneClass = tone === "positive" ? "text-receita" : tone === "negative" ? "text-despesa" : "text-ink";

  return (
    <div className="bg-white border border-line rounded-xl px-4 py-3 flex items-center gap-3">
      <span className={toneClass}>{icon}</span>
      <div>
        <div className="text-[11px] uppercase tracking-wide text-inksoft">{label}</div>
        <div className={`font-mono font-semibold text-lg ${toneClass}`}>{value}</div>
      </div>
    </div>
  );
}
