import { useCallback, useRef, useState } from "react";
import { Camera, FileText, Upload } from "lucide-react";
import { QueueCard } from "../components/QueueCard";
import { analyzeDocument } from "../lib/api";
import type { QueueItem, Transaction } from "../types";

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

interface Props {
  onAdd: (txs: Transaction[]) => Promise<void>;
}

export function Capturar({ onAdd }: Props) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/") || f.type === "application/pdf");

    files.forEach((file) => {
      const id = uid();
      setQueue((q) => [
        ...q,
        {
          id,
          name: file.name,
          kind: file.type === "application/pdf" ? "pdf" : "image",
          status: "lendo",
          extracted: [],
          error: null,
        },
      ]);

      analyzeDocument(file)
        .then((parsed) => {
          const txs = (parsed.transactions || []).map((t) => ({
            ...t,
            id: uid(),
            amount: Number(t.amount) || 0,
          }));
          setQueue((q) => q.map((item) => (item.id === id ? { ...item, status: "pronto", extracted: txs } : item)));
        })
        .catch(() => {
          setQueue((q) =>
            q.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: "erro",
                    error: "Não consegui ler esse arquivo. Tente uma foto mais nítida ou um PDF válido.",
                  }
                : item
            )
          );
        });
    });
  }, []);

  function updateField(itemId: string, txId: string, field: string, value: string | number) {
    setQueue((q) =>
      q.map((item) =>
        item.id === itemId
          ? { ...item, extracted: item.extracted.map((t) => (t.id === txId ? { ...t, [field]: value } : t)) }
          : item
      )
    );
  }

  function removeTx(itemId: string, txId: string) {
    setQueue((q) =>
      q.map((item) => (item.id === itemId ? { ...item, extracted: item.extracted.filter((t) => t.id !== txId) } : item))
    );
  }

  async function confirmItem(itemId: string) {
    const item = queue.find((i) => i.id === itemId);
    if (item) {
      const txs: Transaction[] = item.extracted.map((t) => ({ ...t, source: item.kind }));
      await onAdd(txs);
    }
    setQueue((q) => q.filter((i) => i.id !== itemId));
  }

  function dismissItem(itemId: string) {
    setQueue((q) => q.filter((i) => i.id !== itemId));
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl px-5 py-9 text-center cursor-pointer transition-colors ${
          dragOver ? "border-gold bg-[#FBF6E9]" : "border-line bg-white"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="flex items-center justify-center gap-3.5 mb-2.5 text-inksoft">
          <Camera size={22} />
          <FileText size={22} />
        </div>
        <div className="font-semibold text-[15px]">Solte aqui ou toque para enviar</div>
        <div className="text-sm text-inksoft mt-1">
          Foto de recibo, nota fiscal, comprovante PIX, ou extrato bancário em PDF/foto
        </div>
        <div className="inline-flex items-center gap-1.5 mt-3.5 text-xs text-gold font-mono">
          <Upload size={13} />
          aceita várias imagens ou um PDF por vez
        </div>
      </div>

      {queue.length > 0 && (
        <div className="mt-5 flex flex-col gap-3">
          {queue.map((item) => (
            <QueueCard
              key={item.id}
              item={item}
              onUpdateField={updateField}
              onRemoveTx={removeTx}
              onConfirm={confirmItem}
              onDismiss={dismissItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}
