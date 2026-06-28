import { compressImage, fileToBase64 } from "./files";
import type { AnalyzeResult } from "../types";

export async function analyzeDocument(file: File): Promise<AnalyzeResult> {
  const isPdf = file.type === "application/pdf";

  const { base64, mimeType } = isPdf
    ? { base64: await fileToBase64(file), mimeType: "application/pdf" }
    : await compressImage(file);

  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ base64, mimeType, isPdf }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Falha na análise do documento.");
  }

  return res.json();
}
