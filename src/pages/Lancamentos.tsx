import { useMemo, useState } from "react";
import { Trash2, Download } from "lucide-react";
import type { Transaction } from "../types";
import { StampBadge } from "../components/StampBadge";
import { EmptyState } from "../components/EmptyState";
import { formatBRL, formatDateBR } from "../lib/format";
import { exportTransactionsCsv } from "../lib/exportCsv";

interface Props {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  update: (id: string, patch: Partial<Transaction>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

type TypeFilter = "todos" | "receita" | "despesa";

export function Lancamentos({ transactions, loading, error, update, remove }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todos");
  const [categoryFilter, setCategoryFilter] = useState("todas");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const categories = useMemo(() => {
    const set = new Set(transactions.map((t) => t.category || "Outros"));
    return ["todas", ...Array.from(set)];
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => (typeFilter === "todos" ? true : t.type === typeFilter))
      .filter((t) => (categoryFilter === "todas" ? true : t.category === categoryFilter))
      .filter((t) => (search ? t.description.toLowerCase().includes(search.toLowerCase()) : true))
      .filter((t) => (from ? t.date >= from : true))
      .filter((t) => (to ? t.date <= to : true))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, typeFilter, categoryFilter, search, from, to]);

  const saldoFiltrado = filtered.reduce((s, t) => s + (t.type === "receita" ? t.amount : -t.amount), 0);

  if (loading) return <div className="text-inksoft text-sm">Carregando…</div>;
  if (error) return <div className="text-despesa text-sm">{error}</div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white border border-line rounded-xl p-3.5 flex flex-wrap gap-2.5 items-end">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-inksoft">Buscar</label>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Descrição…"
            className="text-sm border border-line rounded-lg px-2.5 py-1.5 w-40"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-inksoft">Tipo</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="text-sm border border-line rounded-lg px-2.5 py-1.5"
          >
            <option value="todos">Todos</option>
            <option value="receita">Receita</option>
            <option value="despesa">Despesa</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-inksoft">Categoria</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm border border-line rounded-lg px-2.5 py-1.5"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "todas" ? "Todas" : c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-inksoft">De</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="text-sm font-mono border border-line rounded-lg px-2.5 py-1.5"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-inksoft">Até</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="text-sm font-mono border border-line rounded-lg px-2.5 py-1.5"
          />
        </div>
        <button
          onClick={() => exportTransactionsCsv(filtered)}
          className="flex items-center gap-1.5 text-sm font-semibold border border-line rounded-lg px-3 py-1.5 ml-auto hover:bg-paper"
        >
          <Download size={14} />
          Exportar CSV
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Nada por aqui" description="Nenhum lançamento bate com esses filtros." />
      ) : (
        <div className="bg-white border border-line rounded-xl overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-line text-inksoft text-left">
                <th className="px-3 py-2.5 font-semibold">Data</th>
                <th className="px-3 py-2.5 font-semibold">Descrição</th>
                <th className="px-3 py-2.5 font-semibold">Categoria</th>
                <th className="px-3 py-2.5 font-semibold">Tipo</th>
                <th className="px-3 py-2.5 font-semibold text-right">Valor</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-b border-paperdark">
                  <td className="px-3 py-2.5 font-mono text-inksoft whitespace-nowrap">{formatDateBR(t.date)}</td>
                  <td className="px-3 py-2.5">
                    <input
                      value={t.description}
                      onChange={(e) => update(t.id, { description: e.target.value })}
                      className="bg-transparent border-none outline-none w-full"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      value={t.category}
                      onChange={(e) => update(t.id, { category: e.target.value })}
                      className="bg-transparent border-none outline-none text-inksoft w-24"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <StampBadge type={t.type} small />
                  </td>
                  <td className={`px-3 py-2.5 text-right font-mono font-semibold ${t.type === "receita" ? "text-receita" : "text-despesa"}`}>
                    {t.type === "despesa" ? "− " : "+ "}
                    {formatBRL(t.amount)}
                  </td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => remove(t.id)} className="text-inksoft hover:text-despesa">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} className="px-3 py-2.5 font-semibold text-inksoft">
                  Saldo (filtrado)
                </td>
                <td colSpan={2} className={`px-3 py-2.5 text-right font-mono font-bold ${saldoFiltrado >= 0 ? "text-receita" : "text-despesa"}`}>
                  {formatBRL(saldoFiltrado)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
