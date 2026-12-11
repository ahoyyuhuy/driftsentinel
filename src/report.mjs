const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const usd = (n) => "$" + Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });

export function renderMarkdown(results) {
  const lines = ["# DriftSentinel report", "", "Data by CoinGecko API. Read-only agent: no signing, no fund movement.", ""];
  for (const r of results) {
    lines.push(`## ${r.label} — ${r.verdict} (${r.score}/100)`, "");
    lines.push(`- Mint: \`${r.mint}\``, `- Checked: ${r.checkedAt}`, `- Source: ${r.source}`);
    lines.push(`- Total reserve: ${usd(r.totalReserveUsd)} across ${r.pools.length} pool(s); 24h volume ${usd(r.totalVolume24hUsd)}`);
    lines.push(`- Top-pool concentration: ${(r.concentration * 100).toFixed(1)}%; churn ${r.churn.toFixed(2)}x; FDV/reserve ${r.fdvReserve.toFixed(1)}x`);
    if (r.mintInfo?.supplyUi) lines.push(`- On-chain supply (Solana RPC): ${r.mintInfo.supplyUi} (decimals ${r.mintInfo.decimals})`);
    for (const f of r.flags) lines.push(`- FLAG ${f.level.toUpperCase()} ${f.code}: ${f.evidence}`);
    for (const a of r.alerts || []) lines.push(`- ALERT ${a.code}: ${a.evidence}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function renderHtml(results) {
  const cards = results.map((r) => `
  <section class="card">
    <h2>${esc(r.label)} <span class="v ${esc(r.verdict)}">${esc(r.verdict)} ${r.score}/100</span></h2>
    <p class="mint">${esc(r.mint)}</p>
    <ul>
      <li>Total reserve <b>${usd(r.totalReserveUsd)}</b> · ${r.pools.length} pool(s) · 24h volume ${usd(r.totalVolume24hUsd)}</li>
      <li>Top-pool concentration ${(r.concentration * 100).toFixed(1)}% · churn ${r.churn.toFixed(2)}x · FDV/reserve ${r.fdvReserve.toFixed(1)}x</li>
      ${r.mintInfo?.supplyUi ? `<li>On-chain supply ${esc(r.mintInfo.supplyUi)} (decimals ${esc(r.mintInfo.decimals)})</li>` : ""}
      ${(r.flags || []).map((f) => `<li>⚑ ${esc(f.level)} ${esc(f.code)} — ${esc(f.evidence)}</li>`).join("")}
      ${(r.alerts || []).map((a) => `<li>🚨 ${esc(a.code)} — ${esc(a.evidence)}</li>`).join("")}
    </ul>
    <p class="src">${esc(r.source)} · ${esc(r.checkedAt)}</p>
  </section>`).join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DriftSentinel — Solana pool liquidity drift agent</title>
<style>body{font-family:system-ui,sans-serif;background:#0b1020;color:#e8ecf8;margin:0;padding:24px}main{max-width:860px;margin:auto}
.card{background:#151c33;border:1px solid #2a3557;border-radius:14px;padding:18px;margin:16px 0}.mint{font-family:monospace;word-break:break-all;color:#9fb0d8}
.v{font-size:.8em;padding:2px 8px;border-radius:99px;background:#24305a}.FRAGILE,.AVOID{background:#5a2430}.WATCH{background:#5a4a24}.src{color:#8b98bd;font-size:.85em}</style></head>
<body><main><h1>🛰️ DriftSentinel</h1><p>Autonomous Solana pool-liquidity drift agent. Every number traceable to CoinGecko API data; mint verified via Solana RPC. Read-only — never signs, never moves funds.</p>
${cards}<p class="src">Data by CoinGecko. Not financial advice.</p></main></body></html>`;
}
