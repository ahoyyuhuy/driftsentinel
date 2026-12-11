# DriftSentinel 🛰️

**Autonomous Solana pool-liquidity drift agent.** Give it a watchlist of Solana
token mints; it monitors their DEX pools on a schedule, scores liquidity
fragility with evidence for every flag, and alerts only when something
*changes* — reserve drops, new risk flags, verdict flips.

Built for the **Long Tail: AI Agents with CoinGecko Data** track
(Superteam Earn × CoinGecko API hackathon, 1–15 Dec 2026).
This is a separate project from any other Long Tail entry: it does not
estimate sellable size, it watches liquidity *drift over time* and decides
when a human needs to look.

## Why

Price charts hide the thing that actually hurts long-tail holders: the pool
quietly draining. A token can look fine on price while total reserve falls
40% in a day. DriftSentinel snapshots reserve, concentration, churn and
FDV/reserve per token, diffs each snapshot against the last, and stays
silent until a threshold is crossed. Every number in every alert is
traceable to the API response behind it — nothing is invented.

## How CoinGecko API is used

CoinGecko is the data core. For each watchlist mint the agent calls:

- `GET /onchain/networks/solana/tokens/{mint}/pools` — pool reserve (USD),
  24h volume, 24h price change, FDV, transaction counts.

From that single response it derives: total reserve, top-pool
concentration, volume/reserve churn, FDV/reserve gap, and five
evidence-carrying risk flags (`THIN_RESERVE`, `POOL_CONCENTRATION`,
`HIGH_CHURN`, `FDV_RESERVE_GAP`, `SHARP_MOVE_THIN_BOOK`, plus `NO_POOLS`).
With `COINGECKO_API_KEY` set it uses the Pro base URL and
`x-cg-pro-api-key` header (the hackathon Analyst key works); the onchain
endpoint requires a key. Data attributed in every report.

## How Solana is used

- All pool data is Solana onchain data (`network = solana`).
- Each mint is verified directly against Solana mainnet via JSON-RPC
  `getTokenSupply` (supply + decimals) so a watchlist typo or a dead mint
  is caught instead of silently scored.
- Read-only by design: the agent never signs and never moves funds.
  Research/monitoring agents are explicitly welcome in this track.

## Run it

Requires Node.js ≥ 18. Zero dependencies.

```bash
cp .env.example .env   # put your CoinGecko API key in COINGECKO_API_KEY
export $(cat .env | xargs)

# one pass over the example watchlist -> report.json / report.md / report.html
node src/agent.mjs

# autonomous loop: re-check every 15 minutes, alert on drift only
node src/agent.mjs --watch 900

# offline demo with a clearly-labelled sample fixture (no key needed)
npm run demo

# tests
npm test
```

Watchlist format (`examples/watchlist.json`): label, mint, optional
per-token thresholds (`minReserveUsd`, `reserveDropWarnPct`,
`concentrationWarn`, `churnWarn`, `fdvReserveWarn`).

State (last snapshot per mint) is kept in `.driftsentinel-state.json`;
delete it to reset the drift baseline.

## Verified live

11 Dec 2026, live CoinGecko onchain pools + Solana RPC for BONK
(`DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`): 20 pools returned,
total reserve $682,423.78, score 100/100 STABLE, 0 alerts.
See `live-report.md` / `live-report.html`. Unit tests: 6/6 pass
(scoring, flags, drift alerts, report escaping/attribution).

## Screenshots

![Live BONK check](assets/screenshot-live-bonk.png)

![Sample thin token flags](assets/screenshot-thin-token.png)

![Watch mode terminal](assets/screenshot-terminal.png)

Live demo: https://ahoyyuhuy.github.io/driftsentinel/
Demo video: https://github.com/ahoyyuhuy/driftsentinel/releases/download/demo-v1/driftsentinel-demo.mp4

## Not financial advice

Scores are deterministic heuristics over public pool data, not a
recommendation to buy or sell anything.
