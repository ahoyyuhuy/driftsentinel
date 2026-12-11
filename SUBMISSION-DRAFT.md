# Submission — Long Tail: AI Agents with CoinGecko Data

Listing: https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
Deadline: 15 Dec 2026 23:59 UTC = 16 Dec 2026 06:59 WIB. Results 22 Dec 2026.
Prizes: 1st $3,000 USDC + Lite plan 1yr; 2nd $2,000 + Lite; 3rd $1,250 + Lite;
4th–5th Analyst plan 1yr (no USDC). 5 winners.

## Links final (terverifikasi)
- Repo publik: https://github.com/ahoyyuhuy/driftsentinel
- Demo live (GitHub Pages): https://ahoyyuhuy.github.io/driftsentinel/
- Video demo (2m12s, captioned): https://github.com/ahoyyuhuy/driftsentinel/releases/download/demo-v1/driftsentinel-demo.mp4
- Screenshot: assets/screenshot-live-bonk.png, assets/screenshot-thin-token.png,
  assets/screenshot-terminal.png (di repo, tampil di README)

## Teks isian form — siap copy-paste

### Project name
DriftSentinel — Solana pool-liquidity drift agent

### One-liner / short description
An autonomous agent that watches Solana token pools via CoinGecko onchain
data, scores liquidity fragility with evidence, and alerts only when reserve
drifts, a new risk flag appears, or the verdict flips. Read-only: never
signs, never moves funds.

### Long description
Price charts hide the thing that actually hurts long-tail holders: the pool
quietly draining. DriftSentinel takes a watchlist of Solana token mints,
fetches every DEX pool for each mint from the CoinGecko onchain API
(network=solana: reserve USD, 24h volume, price change, FDV, transaction
counts), verifies each mint directly against Solana mainnet via JSON-RPC
getTokenSupply, and derives total reserve, top-pool concentration,
volume/reserve churn and FDV/reserve gap. Five deterministic risk flags
(THIN_RESERVE, POOL_CONCENTRATION, HIGH_CHURN, FDV_RESERVE_GAP,
SHARP_MOVE_THIN_BOOK, plus NO_POOLS) each carry the exact API numbers
behind them — nothing is invented. In watch mode it snapshots each token,
diffs against the previous snapshot, and stays silent until a threshold is
crossed: reserve drop, new flag, or verdict change. Silence is the feature.

Verified live 11 Dec 2026: BONK across 20 pools, $682,423.78 total
reserve, score 100/100 STABLE, 0 alerts. A labelled offline thin-token
sample scores AVOID 14/100 with all five flags. Node.js ≥18, zero
dependencies, 6/6 unit tests pass. Read-only by design: the agent never
signs and never moves funds. Data by CoinGecko API; not financial advice.
This is a different project from our Analytics-track entry (ExitDoor):
ExitDoor estimates sellable size, DriftSentinel watches liquidity drift
over time and decides when a human needs to look.

### How CoinGecko API is used
GET /onchain/networks/solana/tokens/{mint}/pools for every watchlist mint
(Pro base + x-cg-pro-api-key header when COINGECKO_API_KEY is set). Reserve,
volume, FDV and transaction data drive scoring, flags and drift alerts.
Attribution in every report.

### How Solana is used
All pool data is Solana onchain data; each mint is verified via Solana
mainnet JSON-RPC getTokenSupply (supply + decimals). Read-only monitoring
agent, as welcomed by the track.

### Links for the form
- GitHub repo: https://github.com/ahoyyuhuy/driftsentinel
- Live demo: https://ahoyyuhuy.github.io/driftsentinel/
- Demo video: https://github.com/ahoyyuhuy/driftsentinel/releases/download/demo-v1/driftsentinel-demo.mp4

## Sisa langkah Andra (satu-satunya)
1. Buka listing, login Superteam Earn (akun Andra; VM Budi terblokir
   Turnstile), klik Submit.
2. Paste teks di atas, isi 3 link, upload 3 screenshot dari folder assets/
   bila form meminta gambar.
3. Submit sebelum 16 Des 2026 06:59 WIB.

Catatan: video memakai caption narasi di layar (TTS online tidak tersedia
di VM saat packaging); durasi 2m12s ≤ 3 menit.
