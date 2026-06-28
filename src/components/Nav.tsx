import type { ReactNode } from "react";
import { TrendingUp, TrendingDown, Wallet, LayoutDashboard, Camera, List } from "lucide-react";
import type { Transaction } from "../types";
import { formatBRL } from "../lib/format";
import type { View } from "../App";

interface Props {
  transactions: Transaction[];
  view: View;
  onChange: (v: View) => void;
}

export function Nav({ transactions, view, onChange }: Props) {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const thisMonth = transactions.filter((t) => t.date?.startsWith(ym));
  const entradasMes = thisMonth.filter((t) => t.type === "receita").reduce((s, t) => s + t.amount, 0);
  const saidasMes = thisMonth.filter((t) => t.type === "despesa").reduce((s, t) => s + t.amount, 0);
  const saldoTotal = transactions.reduce((s, t) => s + (t.type === "receita" ? t.amount : -t.amount), 0);

  const tabs: { key: View; label: string; icon: ReactNode }[] = [
    { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={15} /> },
    { key: "capturar", label: "Capturar", icon: <Camera size={15} /> },
    { key: "lancamentos", label: "Lançamentos", icon: <List size={15} /> },
  ];

  return (
    <div>
      <div className="bg-ink text-paper px-5 py-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Caixa Certa</h1>
          <p className="text-[13px] text-[#A9B5B1] mt-0.5 mb-4">
            Fotografe ou envie comprovantes e extratos — o lançamento é automático
          </p>
          <div className="flex gap-2.5 flex-wrap">
            <Pill icon={<TrendingUp size={15} />} label="Entradas (mês)" value={formatBRL(entradasMes)} color="#8FD6AE" />
            <Pill icon={<TrendingDown size={15} />} label="Saídas (mês)" value={formatBRL(saidasMes)} color="#E0876B" />
            <Pill
              icon={<Wallet size={15} />}
              label="Saldo total"
              value={formatBRL(saldoTotal)}
              color={saldoTotal >= 0 ? "#8FD6AE" : "#E0876B"}
            />
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-line">
        <div className="max-w-5xl mx-auto flex gap-1 px-5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors ${
                view === t.key ? "border-ink text-ink" : "border-transparent text-inksoft hover:text-ink"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Pill({ icon, label, value, color }: { icon: ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-lg px-3 py-2">
      <span style={{ color }}>{icon}</span>
      <div>
        <div className="text-[10px] uppercase tracking-wide text-[#A9B5B1]">{label}</div>
        <div className="font-mono text-sm font-semibold text-paper">{value}</div>
      </div>
    </div>
  );
}
