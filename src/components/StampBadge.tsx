import type { TransactionType } from "../types";

interface Props {
  type: TransactionType;
  small?: boolean;
}

export function StampBadge({ type, small = false }: Props) {
  const isReceita = type === "receita";
  const sizeClasses = small ? "text-[10px] px-1.5 py-0.5" : "text-[11px] px-2 py-1";
  const colorClasses = isReceita
    ? "border-receita text-receita bg-receitasoft"
    : "border-despesa text-despesa bg-despesasoft";

  return (
    <span
      className={`inline-block font-mono font-semibold uppercase tracking-wide rounded -rotate-3 border-2 whitespace-nowrap ${sizeClasses} ${colorClasses}`}
    >
      {isReceita ? "Receita" : "Despesa"}
    </span>
  );
}
