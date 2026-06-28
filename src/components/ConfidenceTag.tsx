import { AlertTriangle } from "lucide-react";
import type { Confidence } from "../types";

export function ConfidenceTag({ level }: { level: Confidence }) {
  if (level !== "baixa") return null;
  return (
    <span
      className="inline-flex items-center gap-1 text-[11px] font-mono text-gold"
      title="Confiança baixa — confira os dados antes de lançar"
    >
      <AlertTriangle size={12} />
      confirme
    </span>
  );
}
