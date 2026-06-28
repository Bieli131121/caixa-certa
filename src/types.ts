export type TransactionType = "receita" | "despesa";
export type Confidence = "alta" | "media" | "baixa";
export type Source = "image" | "pdf" | "manual";

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  confidence: Confidence;
  source: Source;
  created_at?: string;
}

export interface ExtractedTx {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  confidence: Confidence;
}

export interface QueueItem {
  id: string;
  name: string;
  kind: "image" | "pdf";
  status: "lendo" | "pronto" | "erro";
  extracted: ExtractedTx[];
  error?: string | null;
}

export interface AnalyzeResult {
  document_type: "comprovante" | "extrato";
  transactions: ExtractedTx[];
}
