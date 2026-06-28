import { useState } from "react";
import { Nav } from "./components/Nav";
import { Dashboard } from "./pages/Dashboard";
import { Capturar } from "./pages/Capturar";
import { Lancamentos } from "./pages/Lancamentos";
import { useTransactions } from "./hooks/useTransactions";
import { hasSupabase } from "./lib/supabase";

export type View = "dashboard" | "capturar" | "lancamentos";

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const { transactions, loading, error, add, update, remove } = useTransactions();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Nav transactions={transactions} view={view} onChange={setView} />
      <main className="max-w-5xl mx-auto px-5 py-6">
        {!hasSupabase && (
          <div className="mb-5 text-xs text-gold bg-white border border-line rounded-lg px-3 py-2">
            Rodando em modo local (sem Supabase configurado) — os lançamentos ficam salvos só neste navegador. Veja o
            README para conectar um banco real.
          </div>
        )}

        {view === "dashboard" && (
          <Dashboard transactions={transactions} loading={loading} error={error} onGoCapture={() => setView("capturar")} />
        )}
        {view === "capturar" && <Capturar onAdd={add} />}
        {view === "lancamentos" && (
          <Lancamentos transactions={transactions} loading={loading} error={error} update={update} remove={remove} />
        )}
      </main>
    </div>
  );
}
