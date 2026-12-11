#!/usr/bin/env node
// DriftSentinel — autonomous Solana pool-liquidity drift agent.
// Read-only: never signs, never moves funds. CoinGecko API is the data core;
// Solana RPC verifies the mint on-chain.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { analyzePools, drift } from "./score.mjs";
import { renderHtml, renderMarkdown } from "./report.mjs";

const CG_BASE = process.env.COINGECKO_API_KEY
  ? "https://pro-api.coingecko.com/api/v3"
  : "https://api.coingecko.com/api/v3";
const RPC = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

async function cg(path) {
  const headers = { accept: "application/json" };
  if (process.env.COINGECKO_API_KEY) headers["x-cg-pro-api-key"] = process.env.COINGECKO_API_KEY;
  const res = await fetch(CG_BASE + path, { headers });
  if (!res.ok) throw new Error(`CoinGecko ${res.status} on ${path}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function solanaMint(mint) {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTokenSupply", params: [mint] }),
  });
  const j = await res.json();
  if (j.error) throw new Error(`Solana RPC: ${j.error.message}`);
  return { supplyUi: j.result?.value?.uiAmountString ?? null, decimals: j.result?.value?.decimals ?? null };
}

export async function inspectToken(entry, { sample = null } = {}) {
  let pools, mintInfo = null, source;
  if (sample) {
    pools = sample.pools; mintInfo = sample.mintInfo; source = "SAMPLE FIXTURE (offline demo, not live data)";
  } else {
    const data = await cg(`/onchain/networks/solana/tokens/${entry.mint}/pools`);
    pools = data.data || [];
    mintInfo = await solanaMint(entry.mint).catch((e) => ({ error: e.message }));
    source = "CoinGecko API (onchain pools, network=solana) + Solana RPC getTokenSupply";
  }
  const analysis = analyzePools(pools, entry.thresholds || {});
  return {
    label: entry.label || entry.mint,
    mint: entry.mint,
    checkedAt: new Date().toISOString(),
    source,
    mintInfo,
    ...analysis,
  };
}

async function runOnce(watchlist, opts) {
  const statePath = opts.state;
  let state = {};
  try { state = JSON.parse(await readFile(statePath, "utf8")); } catch {}
  const results = [];
  for (const entry of watchlist) {
    const sample = opts.sample ? JSON.parse(await readFile(opts.sample, "utf8"))[entry.mint] : null;
    const r = await inspectToken(entry, { sample });
    r.alerts = drift(state[entry.mint], r, entry.thresholds || {});
    state[entry.mint] = { totalReserveUsd: r.totalReserveUsd, verdict: r.verdict, score: r.score, flags: r.flags, checkedAt: r.checkedAt };
    results.push(r);
    console.log(`${r.label}  score=${r.score} verdict=${r.verdict} reserve=$${r.totalReserveUsd.toFixed(2)} pools=${r.pools.length} alerts=${r.alerts.length}`);
    for (const a of r.alerts) console.log(`  ALERT ${a.code}: ${a.evidence}`);
  }
  await mkdir(new URL(".", `file://${statePath}`).pathname, { recursive: true }).catch(() => {});
  await writeFile(statePath, JSON.stringify(state, null, 2));
  if (opts.out) {
    await writeFile(opts.out + ".json", JSON.stringify(results, null, 2));
    await writeFile(opts.out + ".md", renderMarkdown(results));
    await writeFile(opts.out + ".html", renderHtml(results));
    console.log(`Reports: ${opts.out}.json / .md / .html`);
  }
  return results;
}

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (import.meta.url === `file://${process.argv[1]}`) {
  const watchlist = JSON.parse(await readFile(get("--watchlist", "examples/watchlist.json"), "utf8"));
  const opts = { state: get("--state", ".driftsentinel-state.json"), out: get("--out", "report"), sample: get("--sample", null) };
  const intervalSec = Number(get("--watch", "0"));
  await runOnce(watchlist, opts);
  if (intervalSec > 0) {
    console.log(`Watching every ${intervalSec}s. Ctrl-C to stop.`);
    setInterval(() => runOnce(watchlist, opts).catch((e) => console.error(e.message)), intervalSec * 1000);
  }
}
