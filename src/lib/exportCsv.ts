import type { Transaction } from "../types";

export function exportTransactionsCsv(transactions: Transaction[]): void {
  const header = ["Data", "Descricao", "Categoria", "Tipo", "Valor"];
  const rows = transactions.map((t) => [
    t.date,
    t.description.replace(/"/g, '""'),
    t.category,
    t.type,
    t.amount.toFixed(2).replace(".", ","),
  ]);

  const csv = [header, ...rows].map((r) => r.map((cell) => `"${cell}"`).join(";")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `lancamentos-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
