// Vercel Serverless Function — roda no servidor, então sua ANTHROPIC_API_KEY
// nunca fica exposta no navegador do usuário.

const PROMPT = `Você é um assistente financeiro. Analise o documento anexado: pode ser uma foto de comprovante de pagamento, nota fiscal, comprovante de PIX, ou um extrato bancário (em PDF ou foto) com várias movimentações.

Identifique CADA transação encontrada no documento e responda APENAS com um JSON válido, sem markdown, sem crases, sem texto antes ou depois, exatamente neste formato:

{"document_type": "comprovante" ou "extrato", "transactions": [{"date": "AAAA-MM-DD", "description": "texto curto descrevendo a transação", "amount": numero positivo sem simbolo de moeda, "type": "despesa" ou "receita", "category": "uma categoria curta em portugues, ex: Fornecedores, Vendas, Aluguel, Servicos, Impostos, Salarios, Combustivel, Material, Outros", "confidence": "alta", "media" ou "baixa"}]}

Regras:
- Use o ano 2026 quando a data não estiver explícita no documento.
- "despesa" = dinheiro saiu do caixa do comerciante/usuário. "receita" = dinheiro entrou.
- Se não for possível ter certeza da direção (ex: comprovante PIX sem contexto claro de quem pagou e quem recebeu), use confidence "baixa", mas ainda assim dê o palpite mais provável para "type".
- Se o documento for um extrato com muitas linhas, extraia todas que conseguir identificar com clareza.
- Nunca invente valores: se não conseguir ler um campo com confiança, ainda inclua a transação com confidence "baixa".`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Método não permitido." });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "ANTHROPIC_API_KEY não configurada no servidor. Veja o README." });
    return;
  }

  const { base64, mimeType, isPdf } = req.body || {};
  if (!base64) {
    res.status(400).json({ error: "Nenhum arquivo recebido." });
    return;
  }

  const contentBlock = isPdf
    ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } }
    : { type: "image", source: { type: "base64", media_type: mimeType || "image/jpeg", data: base64 } };

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 2000,
        messages: [
          {
            role: "user",
            content: [contentBlock, { type: "text", text: PROMPT }],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(502).json({ error: "Erro na API da Anthropic.", detail: errText });
      return;
    }

    const data = await response.json();
    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    res.status(200).json(parsed);
  } catch (err) {
    res.status(500).json({ error: "Falha ao processar o documento.", detail: String(err) });
  }
}
