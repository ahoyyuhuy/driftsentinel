// Deterministic, evidence-first scoring. Every flag carries the numbers behind it.
export function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function analyzePools(pools, thresholds = {}) {
  const t = {
    minReserveUsd: thresholds.minReserveUsd ?? 10_000,
    concentrationWarn: thresholds.concentrationWarn ?? 0.85,
    churnWarn: thresholds.churnWarn ?? 3,
    fdvReserveWarn: thresholds.fdvReserveWarn ?? 250,
  };
  const rows = (pools || []).map((p) => {
    const a = p.attributes || p;
    return {
      address: a.address || p.id || "",
      name: a.name || "",
      reserveUsd: num(a.reserve_in_usd),
      volume24hUsd: num(a.volume_usd?.h24),
      priceChange24h: num(a.price_change_percentage?.h24),
      fdvUsd: num(a.fdv_usd),
      marketCapUsd: num(a.market_cap_usd),
      txns24h: num(a.transactions?.h24?.buys) + num(a.transactions?.h24?.sells),
    };
  }).sort((x, y) => y.reserveUsd - x.reserveUsd);

  const totalReserveUsd = rows.reduce((s, r) => s + r.reserveUsd, 0);
  const totalVolume24hUsd = rows.reduce((s, r) => s + r.volume24hUsd, 0);
  const top = rows[0] || null;
  const concentration = top && totalReserveUsd > 0 ? top.reserveUsd / totalReserveUsd : 0;
  const churn = totalReserveUsd > 0 ? totalVolume24hUsd / totalReserveUsd : 0;
  const fdvReserve = top && totalReserveUsd > 0 && top.fdvUsd > 0 ? top.fdvUsd / totalReserveUsd : 0;

  const flags = [];
  if (!rows.length) flags.push({ level: "critical", code: "NO_POOLS", evidence: "0 pools returned" });
  if (totalReserveUsd > 0 && totalReserveUsd < t.minReserveUsd)
    flags.push({ level: "high", code: "THIN_RESERVE", evidence: `total reserve $${totalReserveUsd.toFixed(2)} < $${t.minReserveUsd}` });
  if (concentration >= t.concentrationWarn)
    flags.push({ level: "medium", code: "POOL_CONCENTRATION", evidence: `top pool holds ${(concentration * 100).toFixed(1)}% of reserve` });
  if (churn >= t.churnWarn)
    flags.push({ level: "medium", code: "HIGH_CHURN", evidence: `24h volume is ${churn.toFixed(2)}x total reserve` });
  if (fdvReserve >= t.fdvReserveWarn)
    flags.push({ level: "high", code: "FDV_RESERVE_GAP", evidence: `FDV is ${fdvReserve.toFixed(1)}x total reserve` });
  if (top && Math.abs(top.priceChange24h) >= 50 && totalReserveUsd < 50_000)
    flags.push({ level: "medium", code: "SHARP_MOVE_THIN_BOOK", evidence: `top pool moved ${top.priceChange24h.toFixed(1)}% in 24h on $${totalReserveUsd.toFixed(2)} reserve` });

  const penalty = flags.reduce((s, f) => s + ({ critical: 60, high: 25, medium: 12, low: 5 }[f.level] || 0), 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const verdict = score >= 80 ? "STABLE" : score >= 55 ? "WATCH" : score >= 30 ? "FRAGILE" : "AVOID";
  return { pools: rows, totalReserveUsd, totalVolume24hUsd, concentration, churn, fdvReserve, flags, score, verdict };
}

export function drift(previous, current, thresholds = {}) {
  const dropWarn = thresholds.reserveDropWarnPct ?? 20;
  const alerts = [];
  if (!previous) return alerts;
  if (previous.totalReserveUsd > 0) {
    const pct = ((current.totalReserveUsd - previous.totalReserveUsd) / previous.totalReserveUsd) * 100;
    if (pct <= -dropWarn)
      alerts.push({ code: "RESERVE_DROP", evidence: `reserve ${pct.toFixed(1)}% since last snapshot ($${previous.totalReserveUsd.toFixed(2)} -> $${current.totalReserveUsd.toFixed(2)})` });
    if (pct >= dropWarn)
      alerts.push({ code: "RESERVE_SURGE", evidence: `reserve +${pct.toFixed(1)}% since last snapshot ($${previous.totalReserveUsd.toFixed(2)} -> $${current.totalReserveUsd.toFixed(2)})` });
  }
  const prevCodes = new Set((previous.flags || []).map((f) => f.code));
  for (const f of current.flags || [])
    if (!prevCodes.has(f.code)) alerts.push({ code: "NEW_FLAG_" + f.code, evidence: f.evidence });
  if (previous.verdict !== current.verdict)
    alerts.push({ code: "VERDICT_CHANGE", evidence: `${previous.verdict} -> ${current.verdict} (score ${previous.score} -> ${current.score})` });
  return alerts;
}
