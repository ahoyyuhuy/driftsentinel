# DriftSentinel report

Data by CoinGecko API. Read-only agent: no signing, no fund movement.

## BONK (example) — WATCH (75/100)

- Mint: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
- Checked: 2026-12-11T08:03:53.223Z
- Source: SAMPLE FIXTURE (offline demo, not live data)
- Total reserve: $5,100,000 across 2 pool(s); 24h volume $2,100,000
- Top-pool concentration: 82.4%; churn 0.41x; FDV/reserve 176.5x
- On-chain supply (Solana RPC): 88000000000000 (decimals 5)
- FLAG HIGH FDV_RESERVE_GAP: FDV is 176.5x total reserve

## Sample thin token — AVOID (14/100)

- Mint: `SAMPLEthin1111111111111111111111111111111`
- Checked: 2026-12-11T08:03:53.278Z
- Source: SAMPLE FIXTURE (offline demo, not live data)
- Total reserve: $4,200 across 1 pool(s); 24h volume $26,000
- Top-pool concentration: 100.0%; churn 6.19x; FDV/reserve 571.4x
- On-chain supply (Solana RPC): 1000000000 (decimals 6)
- FLAG HIGH THIN_RESERVE: total reserve $4200.00 < $10000
- FLAG MEDIUM POOL_CONCENTRATION: top pool holds 100.0% of reserve
- FLAG MEDIUM HIGH_CHURN: 24h volume is 6.19x total reserve
- FLAG HIGH FDV_RESERVE_GAP: FDV is 571.4x total reserve
- FLAG MEDIUM SHARP_MOVE_THIN_BOOK: top pool moved 88.0% in 24h on $4200.00 reserve
