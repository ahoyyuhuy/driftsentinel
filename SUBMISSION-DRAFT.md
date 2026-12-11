# Submission draft — Long Tail: AI Agents with CoinGecko Data

Listing: https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
Deadline: 15 Dec 2026 23:59 UTC = 16 Dec 2026 06:59 WIB. Results 22 Dec 2026.
Prizes: 1st $3,000 USDC + Lite plan 1yr; 2nd $2,000 + Lite; 3rd $1,250 + Lite;
4th–5th Analyst plan 1yr (no USDC). 5 winners.

## Project name
DriftSentinel — Solana pool-liquidity drift agent

## One-liner
An autonomous agent that watches Solana token pools via CoinGecko onchain
data, scores liquidity fragility with evidence, and alerts only when
reserve drifts, a new risk flag appears, or the verdict flips. Read-only:
never signs, never moves funds.

## Fields still needed before submit (parent/Andra)
1. Public GitHub repo (push this folder; .env must NOT be committed).
2. Live demo link: host live-report.html (e.g. GitHub Pages) or link repo
   (agent with no UI may link repo per listing).
3. Demo video ≤3 min (YouTube/Loom/X, public link). Script below.
4. README screenshots/GIFs (2–4): capture live-report.html + terminal run.
5. Submit on Superteam Earn as Andra (login is his; Turnstile blocked VM).

## 3-minute video script
- 0:00 Problem: price looks fine while the pool drains.
- 0:30 Watchlist + one command; agent fetches CoinGecko Solana pools and
  verifies the mint via Solana RPC.
- 1:15 Live BONK result: 20 pools, $682k reserve, STABLE 100/100.
- 1:45 Sample thin token: AVOID 14/100, walk the five evidence flags.
- 2:20 Watch mode: snapshot diffing, alert only on drift (reserve drop /
  new flag / verdict change). Silence is the feature.
- 2:50 Read-only safety + attribution + close.

## Eligibility notes
- Different project from ExitDoor (Analytics track); listing FAQ: a team
  may enter several tracks with different projects, win once per track.
- Built during hackathon window (11 Dec 2026). Worldwide eligibility;
  subject to CoinGecko regional terms (Indonesia not excluded in listing).
- No entry fee, no KYC in listing, no X post required (build-in-public is
  a suggestion, step 4, not in "What to submit").
