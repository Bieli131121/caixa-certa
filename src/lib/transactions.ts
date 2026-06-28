import { supabase, hasSupabase } from "./supabase";
import type { Transaction } from "../types";

const LOCAL_KEY = "caixa-certa-transacoes";

function readLocal(): Transaction[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as Transaction[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(list: Transaction[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

interface SupabaseRow {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  tipo: Transaction["type"];
  categoria: string;
  confianca: Transaction["confidence"];
  origem: Transaction["source"];
  created_at?: string;
}

function rowToTransaction(row: SupabaseRow): Transaction {
  return {
    id: row.id,
    date: row.data,
    description: row.descricao,
    amount: Number(row.valor),
    type: row.tipo,
    category: row.categoria,
    confidence: row.confianca,
    source: row.origem,
    created_at: row.created_at,
  };
}

function transactionToRow(t: Transaction) {
  return {
    id: t.id,
    data: t.date,
    descricao: t.description,
    valor: t.amount,
    tipo: t.type,
    categoria: t.category,
    confianca: t.confidence,
    origem: t.source,
  };
}

export async function listTransactions(): Promise<Transaction[]> {
  if (hasSupabase && supabase) {
    const { data, error } = await supabase.from("transacoes").select("*").order("data", { ascending: false });
    if (error) throw error;
    return (data || []).map((row) => rowToTransaction(row as SupabaseRow));
  }
  return readLocal().sort((a, b) => b.date.localeCompare(a.date));
}

export async function insertTransactions(txs: Transaction[]): Promise<void> {
  if (hasSupabase && supabase) {
    const rows = txs.map(transactionToRow);
    const { error } = await supabase.from("transacoes").insert(rows);
    if (error) throw error;
    return;
  }
  const current = readLocal();
  writeLocal([...current, ...txs]);
}

const FIELD_MAP: Record<string, string> = {
  date: "data",
  description: "descricao",
  amount: "valor",
  type: "tipo",
  category: "categoria",
  confidence: "confianca",
  source: "origem",
};

export async function updateTransaction(id: string, patch: Partial<Transaction>): Promise<void> {
  if (hasSupabase && supabase) {
    const row: Record<string, unknown> = {};
    Object.entries(patch).forEach(([key, value]) => {
      row[FIELD_MAP[key] || key] = value;
    });
    const { error } = await supabase.from("transacoes").update(row).eq("id", id);
    if (error) throw error;
    return;
  }
  const current = readLocal();
  writeLocal(current.map((t) => (t.id === id ? { ...t, ...patch } : t)));
}

export async function deleteTransaction(id: string): Promise<void> {
  if (hasSupabase && supabase) {
    const { error } = await supabase.from("transacoes").delete().eq("id", id);
    if (error) throw error;
    return;
  }
  const current = readLocal();
  writeLocal(current.filter((t) => t.id !== id));
}
