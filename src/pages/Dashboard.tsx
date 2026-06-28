import { useMemo } from "react";
import { TrendingUp, TrendingDown, Wallet, AlertCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import type { Transaction } from "../types";
import { StatCard } from "../components/StatCard";
import { StampBadge } from "../components/StampBadge";
import { EmptyState } from "../components/EmptyState";
import { formatBRL, formatDateBR } from "../lib/format";

interface Props {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  onGoCapture?: () => void;
}

export function Dashboard({ transactions, loading, error, onGoCapture }: Props) {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const thisMonth = transactions.filter((t) => t.date?.startsWith(ym));
  const entradasMes = thisMonth.filter((t) => t.type === "receita").reduce((s, t) => s + t.amount, 0);
  const saidasMes = thisMonth.filter((t) => t.type === "despesa").reduce((s, t) => s + t.amount, 0);
  const saldoTotal = transactions.reduce((s, t) => s + (t.type === "receita" ? t.amount : -t.amount), 0);
  const maiorDespesaMes = [...thisMonth].filter((t) => t.type === "despesa").sort((a, b) => b.amount - a.amount)[0];

  const monthlyData = useMemo(() => {
    const months: { key: string; label: string; receita: number; despesa: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push({ key, label: d.toLocaleDateString("pt-BR", { month: "short" }), receita: 0, despesa: 0 });
    }
    transactions.forEach((t) => {
      const key = t.date?.slice(0, 7);
      const m = months.find((mm) => mm.key === key);
      if (m) m[t.type] += t.amount;
    });
    return months;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions]);

  const balanceSeries = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
    let running = 0;
    return sorted.map((t) => {
      running += t.type === "receita" ? t.amount : -t.amount;
      return { date: formatDateBR(t.date), saldo: Math.round(running * 100) / 100 };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => t.type === "despesa")
      .forEach((t) => {
        const key = t.category || "Outros";
        map[key] = (map[key] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, [transactions]);

  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  if (loading) return <div className="text-inksoft text-sm">Carregando…</div>;

  if (error) {
    return (
      <div className="flex items-center gap-2 text-despesa text-sm bg-despesasoft border border-despesa/30 rounded-lg px-3 py-2.5">
        <AlertCircle size={16} />
        {error}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        title="Seu caixa está zerado"
        description="Envie o primeiro comprovante para ver o dashboard ganhar vida."
        action={
          onGoCapture && (
            <button onClick={onGoCapture} className="bg-ink text-white rounded-lg px-4 py-2 text-sm font-semibold">
              Capturar comprovante
            </button>
          )
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={<TrendingUp size={18} />} label="Entradas (mês)" value={formatBRL(entradasMes)} tone="positive" />
        <StatCard icon={<TrendingDown size={18} />} label="Saídas (mês)" value={formatBRL(saidasMes)} tone="negative" />
        <StatCard
          icon={<Wallet size={18} />}
          label="Saldo total"
          value={formatBRL(saldoTotal)}
          tone={saldoTotal >= 0 ? "positive" : "negative"}
        />
        <StatCard
          icon={<AlertCircle size={18} />}
          label="Maior despesa (mês)"
          value={maiorDespesaMes ? formatBRL(maiorDespesaMes.amount) : "—"}
          tone="negative"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-line rounded-xl p-4">
          <div className="text-[13px] font-semibold text-inksoft mb-2.5">Entradas x Saídas (6 meses)</div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#D9D3C0" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#5B6B66" }} axisLine={{ stroke: "#D9D3C0" }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#5B6B66" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatBRL(Number(v) || 0)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="receita" name="Receita" fill="#2F6F4E" radius={[3, 3, 0, 0]} />
                <Bar dataKey="despesa" name="Despesa" fill="#B0452C" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4">
          <div className="text-[13px] font-semibold text-inksoft mb-2.5">Saldo acumulado</div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <AreaChart data={balanceSeries} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="saldoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2F6F4E" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#2F6F4E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#D9D3C0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "#5B6B66" }}
                  axisLine={{ stroke: "#D9D3C0" }}
                  tickLine={false}
                  minTickGap={20}
                />
                <YAxis tick={{ fontSize: 11, fill: "#5B6B66" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => formatBRL(Number(v) || 0)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area type="monotone" dataKey="saldo" stroke="#2F6F4E" fill="url(#saldoGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-line rounded-xl p-4">
          <div className="text-[13px] font-semibold text-inksoft mb-2.5">Maiores categorias de despesa</div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={categoryData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid horizontal={false} stroke="#D9D3C0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#5B6B66" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 11, fill: "#5B6B66" }} axisLine={false} tickLine={false} width={90} />
                <Tooltip formatter={(v) => formatBRL(Number(v) || 0)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="total" fill="#B0452C" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4">
          <div className="text-[13px] font-semibold text-inksoft mb-2.5">Atividade recente</div>
          <div className="flex flex-col gap-2">
            {recent.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-sm border-b border-paperdark pb-2 last:border-0 last:pb-0">
                <div className="flex items-center gap-2 min-w-0">
                  <StampBadge type={t.type} small />
                  <span className="truncate">{t.description}</span>
                </div>
                <span className={`font-mono font-semibold whitespace-nowrap ml-2 ${t.type === "receita" ? "text-receita" : "text-despesa"}`}>
                  {t.type === "despesa" ? "− " : "+ "}
                  {formatBRL(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
