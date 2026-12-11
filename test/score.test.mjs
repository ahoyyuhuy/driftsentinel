import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePools, drift } from "../src/score.mjs";
import { renderHtml, renderMarkdown } from "../src/report.mjs";

const pool = (reserve, vol, extra = {}) => ({ attributes: { address: "p" + reserve, reserve_in_usd: String(reserve), volume_usd: { h24: String(vol) }, price_change_percentage: { h24: "1" }, fdv_usd: "0", ...extra } });

test("healthy deep pools score STABLE with no flags", () => {
  const r = analyzePools([pool(500_000, 50_000), pool(400_000, 40_000)]);
  assert.equal(r.verdict, "STABLE");
  assert.equal(r.flags.length, 0);
  assert.equal(r.totalReserveUsd, 900_000);
});

test("thin, concentrated, high-churn pool is flagged with evidence", () => {
  const r = analyzePools([pool(4_200, 26_000, { fdv_usd: "2400000", price_change_percentage: { h24: "88" } })]);
  const codes = r.flags.map((f) => f.code);
  assert.ok(codes.includes("THIN_RESERVE"));
  assert.ok(codes.includes("POOL_CONCENTRATION"));
  assert.ok(codes.includes("HIGH_CHURN"));
  assert.ok(codes.includes("FDV_RESERVE_GAP"));
  assert.ok(r.flags.every((f) => f.evidence.length > 5));
  assert.ok(r.score < 55);
});

test("no pools is critical, never a fabricated score", () => {
  const r = analyzePools([]);
  assert.equal(r.flags[0].code, "NO_POOLS");
  assert.equal(r.totalReserveUsd, 0);
});

test("drift alerts on reserve drop, new flag and verdict change", () => {
  const prev = { totalReserveUsd: 100_000, verdict: "STABLE", score: 100, flags: [] };
  const cur = analyzePools([pool(60_000, 10_000)]);
  const alerts = drift(prev, cur, {});
  assert.ok(alerts.some((a) => a.code === "RESERVE_DROP"));
  assert.ok(alerts.some((a) => a.code.startsWith("NEW_FLAG_")));
});

test("no drift on first snapshot", () => {
  assert.deepEqual(drift(null, analyzePools([pool(60_000, 10_000)])), []);
});

test("reports carry attribution and escape labels", () => {
  const r = [{ label: "<b>x</b>", mint: "m", checkedAt: "t", source: "s", pools: [], totalReserveUsd: 0, totalVolume24hUsd: 0, concentration: 0, churn: 0, fdvReserve: 0, flags: [], alerts: [], score: 40, verdict: "FRAGILE", mintInfo: null }];
  assert.match(renderMarkdown(r), /CoinGecko/);
  assert.doesNotMatch(renderHtml(r), /<b>x<\/b>/);
});
