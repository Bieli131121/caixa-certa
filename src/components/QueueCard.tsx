import { FileText, Image as ImageIcon, Loader2, Check, X, Trash2 } from "lucide-react";
import type { QueueItem } from "../types";
import { ConfidenceTag } from "./ConfidenceTag";

interface Props {
  item: QueueItem;
  onUpdateField: (itemId: string, txId: string, field: string, value: string | number) => void;
  onRemoveTx: (itemId: string, txId: string) => void;
  onConfirm: (itemId: string) => void;
  onDismiss: (itemId: string) => void;
}

export function QueueCard({ item, onUpdateField, onRemoveTx, onConfirm, onDismiss }: Props) {
  const Icon = item.kind === "pdf" ? FileText : ImageIcon;

  return (
    <div className="bg-white border border-line rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2 text-inksoft">
          <Icon size={16} />
          <span className="text-[13px] font-mono">{item.name}</span>
        </div>
        <button onClick={() => onDismiss(item.id)} className="text-inksoft hover:text-ink" aria-label="Descartar">
          <X size={16} />
        </button>
      </div>

      {item.status === "lendo" && (
        <div className="flex items-center gap-2 text-inksoft text-sm py-2">
          <Loader2 size={16} className="animate-spin" />
          Lendo documento…
        </div>
      )}

      {item.status === "erro" && <div className="text-despesa text-sm py-2">{item.error}</div>}

      {item.status === "pronto" && (
        <>
          {item.extracted.length === 0 ? (
            <div className="text-inksoft text-sm">Não encontrei nenhuma transação legível nesse arquivo.</div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {item.extracted.map((tx) => (
                <div key={tx.id} className="border border-dashed border-line rounded-lg p-2.5 bg-paper">
                  <div className="flex items-start justify-between gap-3">
                    <input
                      value={tx.description}
                      onChange={(e) => onUpdateField(item.id, tx.id, "description", e.target.value)}
                      className="flex-1 bg-transparent border-none outline-none text-sm text-ink"
                    />
                    <button onClick={() => onRemoveTx(item.id, tx.id)} className="text-inksoft hover:text-despesa">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap mt-1.5">
                    <input
                      type="date"
                      value={tx.date}
                      onChange={(e) => onUpdateField(item.id, tx.id, "date", e.target.value)}
                      className="font-mono text-xs border border-line rounded px-1.5 py-1 bg-white"
                    />
                    <input
                      value={tx.category}
                      onChange={(e) => onUpdateField(item.id, tx.id, "category", e.target.value)}
                      className="text-xs border border-line rounded px-1.5 py-1 bg-white w-28 text-inksoft"
                    />
                    <select
                      value={tx.type}
                      onChange={(e) => onUpdateField(item.id, tx.id, "type", e.target.value)}
                      className="text-xs border border-line rounded px-1.5 py-1 bg-white"
                    >
                      <option value="receita">Receita</option>
                      <option value="despesa">Despesa</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={tx.amount}
                      onChange={(e) => onUpdateField(item.id, tx.id, "amount", Number(e.target.value))}
                      className="font-mono text-sm font-semibold border border-line rounded px-1.5 py-1 bg-white w-24 ml-auto"
                    />
                    <ConfidenceTag level={tx.confidence} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => onConfirm(item.id)}
            disabled={item.extracted.length === 0}
            className={`mt-3 flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold ${
              item.extracted.length === 0 ? "bg-paperdark text-inksoft cursor-not-allowed" : "bg-ink text-white hover:opacity-90"
            }`}
          >
            <Check size={15} />
            Confirmar e lançar no caixa
          </button>
        </>
      )}
    </div>
  );
}
