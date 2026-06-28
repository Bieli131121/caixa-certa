import { useCallback, useEffect, useState } from "react";
import type { Transaction } from "../types";
import * as repo from "../lib/transactions";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await repo.listTransactions();
      setTransactions(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar lançamentos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (txs: Transaction[]) => {
      await repo.insertTransactions(txs);
      await refresh();
    },
    [refresh]
  );

  const update = useCallback(
    async (id: string, patch: Partial<Transaction>) => {
      await repo.updateTransaction(id, patch);
      await refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await repo.deleteTransaction(id);
      await refresh();
    },
    [refresh]
  );

  return { transactions, loading, error, add, update, remove, refresh };
}
