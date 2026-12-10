<div align="center">

# Token Vesting

**Time-based ERC-20 vesting, made transparent on-chain and readable on-screen.**

[![Solidity](https://img.shields.io/badge/Solidity-0.8.31-363636?logo=solidity)](./src/TokenVesting.sol)
[![Foundry](https://img.shields.io/badge/Built%20with-Foundry-E07A5F)](https://book.getfoundry.sh/)
[![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](./frontend)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](./frontend)
[![Network](https://img.shields.io/badge/Network-Sepolia-6E7F99)](https://sepolia.etherscan.io/address/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22)
[![Verified](https://img.shields.io/badge/Contract-Verified-2E7D5B)](#deployed-contract-and-verification)
[![Tests](https://img.shields.io/badge/Tests-20%20passing-2E7D5B)](#engineering-quality)
[![License](https://img.shields.io/badge/License-MIT-8A8A8A)](./LICENSE)

[Live Demo](https://token-vesting-navy.vercel.app) · [Contract on Etherscan](https://sepolia.etherscan.io/address/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22#code) · [Source](./src/TokenVesting.sol)

</div>

![Token Vesting dashboard on Sepolia](./docs/images/hero.png)

## Table of Contents

- [TL;DR](#tldr)
- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Live Demo](#live-demo)
- [Screenshots](#screenshots)
- [Features](#features)
- [How Vesting Works Here](#how-vesting-works-here)
- [Architecture](#architecture)
- [Deployed Contract and Verification](#deployed-contract-and-verification)
- [Engineering Quality](#engineering-quality)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Security Considerations and Limitations](#security-considerations-and-limitations)
- [Design Decisions](#design-decisions)
- [More Web3 Projects](#more-web3-projects)
- [Author](#author)
- [License](#license)

## TL;DR

- A Solidity ERC-20 vesting contract deployed and verified on Sepolia, with a React/TypeScript frontend that reads live on-chain state.
- The schedule is simple and explicit: 3-month cliff, 12-month linear-by-interval vesting, 90-day unlock steps, 100 USDC total allocation.
- The contract is a testnet demo. On-chain right now it holds `0` USDC, has released `0`, and has `0` vested (the cliff is March 9, 2027). No release has happened.
- The frontend includes a time-travel simulator that uses the same BigInt math as the contract, backed by automated tests.

## The Problem

Token grants are often promised on a schedule but handled manually. That creates avoidable trust problems:

- a beneficiary can be given full access too early;
- a team can claim tokens are "vested" without a clear, public rule;
- release timing becomes an off-chain coordination task instead of an on-chain guarantee.

For teams, contributors, and investors, the missing piece is a small system that makes the schedule enforceable and easy to inspect.

## The Solution

This project puts the schedule in a smart contract and makes the contract state legible in a UI.

- **The contract** holds the rules: who the beneficiary is, when vesting starts, when the cliff ends, how much is vested, and how much can be released.
- **The frontend** reads those values from Sepolia through public RPCs, shows the schedule as a timeline, and lets anyone trigger `release()` when tokens are actually due.
- **The math is shared in spirit, not duplicated blindly:** the frontend mirrors the contract formula in BigInt and tests the same schedule boundaries.

The result is a vesting flow that a recruiter, auditor, or teammate can understand in a minute: what is locked, what is vested, what is releasable, and why.

## Live Demo

**Live app:** [token-vesting-navy.vercel.app](https://token-vesting-navy.vercel.app)

Guided tour:

1. Open the **Dashboard** to see live on-chain values (total allocation, vested, released, releasable, and contract balance).
2. Use the **Time Travel Simulator** to scrub the schedule and see how vested/releasable amounts change at the cliff and each 90-day unlock.
3. Check the **Release panel** to see why release is disabled right now (before cliff, nothing releasable, contract not funded).
4. Follow the explorer links to inspect the verified contract source and the deployment transaction on Sepolia.

> Note: this is a Sepolia testnet demo. The contract is not funded (`USDC balanceOf(contract) = 0`) and no tokens have been released. The UI is designed to show this state honestly.

## Screenshots

| Dashboard | Vesting timeline |
|---|---|
| ![Live dashboard showing on-chain vesting values](./docs/images/dashboard.png) | ![Vesting timeline with cliff and unlock steps](./docs/images/timeline.png) |

| Time travel simulator | Release panel |
|---|---|
| ![Time travel simulator showing vested amount over time](./docs/images/simulator.png) | ![Release panel showing wallet and release state](./docs/images/release-panel.png) |

| How it works | Honest limitations |
|---|---|
| ![How the vesting contract works section](./docs/images/how-it-works.png) | ![Limitations and footer section](./docs/images/limitations.png) |

<p align="center">
  <img src="./docs/images/mobile.png" alt="Mobile view of the vesting dashboard" width="320" />
</p>

## Features

### Smart contract

- ERC-20 vesting for a single beneficiary and a single token allocation.
- Configurable start timestamp, cliff duration, total vesting duration, and total amount.
- Fixed 90-day vesting interval with cumulative unlocks.
- Read functions for `vestedAmount()` and `releasableAmount()`.
- Permissionless `release()`: anyone can call it, but tokens always go to the beneficiary.
- Emits `TokensReleased` for off-chain tracking.
- Uses OpenZeppelin `SafeERC20` for token transfers and checks for zero addresses.

### Frontend

- Live dashboard reads contract and token state from Sepolia (public RPC fallback, no wallet required for reads).
- Timeline visualization with cliff and 90-day unlock markers.
- Time travel simulator (client-side BigInt math mirroring the contract) with a "what-if" table.
- Release panel with injected-wallet connect, network check/switch to Sepolia, transaction states, and friendly revert messages.
- Release history from ERC-20 `Transfer` logs (bounded scan from deploy block).
- Clear handling for the real current state: before cliff, zero vested, zero balance, not funded.
- Responsive layout (mobile to desktop), accessible labels/landmarks, and reduced-motion support.

## How Vesting Works Here

This deployment uses the exact parameters encoded in the Sepolia contract:

| Parameter | Value |
|---|---:|
| Token | USDC (`0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`, 6 decimals) |
| Beneficiary | `0xeAcE4A5a0080d60aeCE321949D158bE53D450Bc1` |
| Total allocation | `100000000` raw units = **100 USDC** |
| Start | `1796789565` (2026-12-09 04:12:45 UTC) |
| Cliff | `1804565565` (2027-03-09 04:12:45 UTC), 90 days after start |
| Duration | `31104000` seconds (360 days / 12 months) |
| Interval | `7776000` seconds (90 days) |
| End | `1827893565` (2027-12-04 04:12:45 UTC) |

**Formula (as implemented):**

```text
if timestamp < cliff: 0
if timestamp >= start + duration: totalAmount
else:
  elapsedIntervals = (timestamp - start) / INTERVAL_DURATION   // integer division
  vested = (totalAmount * elapsedIntervals * INTERVAL_DURATION) / duration
releasable = vested - released
```

The key detail is integer division: tokens unlock only at completed 90-day intervals, not continuously every second.

**Example schedule (100 USDC):**

| Time | Elapsed intervals | Vested | Newly unlocked |
|---|---:|---:|---:|
| Before cliff (< 2027-03-09) | 0 | 0 USDC | 0 USDC |
| 3 months (cliff) | 1 | 25 USDC | 25 USDC |
| 6 months | 2 | 50 USDC | 25 USDC |
| 9 months | 3 | 75 USDC | 25 USDC |
| 12 months (end) | 4 | 100 USDC | 25 USDC |

The frontend simulator uses the same schedule math in TypeScript/BigInt (`frontend/src/lib/vesting.ts`) and is covered by unit tests.

## Architecture

```mermaid
flowchart LR
  U[User / Browser] --> FE[React + Vite frontend]
  FE -->|wagmi / viem read calls<br/>multicall + public RPC fallback| RPC[Sepolia public RPC]
  RPC --> TV[TokenVesting contract]
  RPC --> USDC[USDC ERC-20 contract]
  TV -->|safeTransfer on release| USDC
  USDC -->|tokens to beneficiary| B[Beneficiary wallet]
  FE -->|release() via injected wallet| TV
  FE -->|Transfer logs from deploy block| RPC
  S[Deployer / funding source] -. funds USDC .-> TV
```

The frontend never needs a backend. Reads go directly to chain through public RPCs; writes happen only when a connected wallet calls `release()`.

## Deployed Contract and Verification

| Item | Value |
|---|---|
| Network | Sepolia (chain ID `11155111`) |
| TokenVesting contract | [`0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22`](https://sepolia.etherscan.io/address/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22) |
| Deployment tx | [`0x51ae1e44691aeb2f603f70f1fa5e8cca395f475ffdd68b9fedf1be78aff8c37e`](https://sepolia.etherscan.io/tx/0x51ae1e44691aeb2f603f70f1fa5e8cca395f475ffdd68b9fedf1be78aff8c37e) |
| Deployer | [`0x708f5b324aCcC61c9bfc30bF10653783e3680d4E`](https://sepolia.etherscan.io/address/0x708f5b324aCcC61c9bfc30bF10653783e3680d4E) |
| Token (USDC) | [`0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`](https://sepolia.etherscan.io/address/0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238) |
| Etherscan (source) | [Address / code page](https://sepolia.etherscan.io/address/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22#code) (page loads; API key required for source-code API check) |
| Blockscout | [Verified contract page](https://eth-sepolia.blockscout.com/address/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22?tab=contract) (Blockscout API reports `is_verified=true`) |
| Sourcify | [Exact match](https://repo.sourcify.dev/contracts/full_match/11155111/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22/) (API: `exact_match`, verified 2026-12-09T04:16:49Z) |

**Live on-chain status (read via `cast` on 2026-12-10):** `totalAmount=100000000` (100 USDC), `released=0`, `vestedAmount=0`, `releasableAmount=0`, `balanceOf(vesting)=0`. The contract is deployed but not funded, and the cliff has not passed.

## Engineering Quality

### Smart contract (Foundry)

Command: `forge test`

```text
Ran 1 test suite in 22.87ms (7.95ms CPU time): 20 tests passed, 0 failed, 0 skipped (20 total tests)
```

Command: `forge coverage --report summary`

| File | % Lines | % Statements | % Branches | % Funcs |
|---|---:|---:|---:|---:|
| `src/TokenVesting.sol` | 100.00% (27/27) | 100.00% (22/22) | 87.50% (7/8) | 100.00% (4/4) |
| Total | 100.00% (27/27) | 100.00% (22/22) | 87.50% (7/8) | 100.00% (4/4) |

The 20 tests cover constructor validation (zero addresses, zero amount, cliff > duration), cliff/interval vesting math, release behavior, and event emission.

### Frontend (Vitest)

Command: `cd frontend && npm run test -- --run`

```text
Test Files  1 passed (1)
Tests       14 passed (14)
```

The frontend tests cover the mirrored vesting math (before start, before cliff, at cliff, each interval, end, and released subtraction) used by the simulator.

### Lighthouse (live demo, 2026-12-10)

Lighthouse was run against `https://token-vesting-navy.vercel.app`.

| Mode | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Mobile | 65 | 100 | 96 | 100 |
| Desktop | 94 | 100 | 96 | 100 |

Notes: the desktop score is strong; the mobile performance score is lower (LCP-heavy on a first load of the animated, data-fetching landing page). This is reported honestly rather than hidden.

## Tech Stack

| Layer | Tools |
|---|---|
| Smart contract | Solidity `^0.8.31`, Foundry (`forge`/`cast`), OpenZeppelin (`SafeERC20`, `IERC20`) |
| Tests / coverage | Forge tests, `forge coverage` |
| Frontend | React 18, TypeScript 5 (strict), Vite 6, Tailwind CSS 3, Framer Motion |
| Web3 client | wagmi v2, viem, TanStack Query |
| Deployment | Vercel (frontend), Sepolia (contract) |

## Getting Started

### Prerequisites

- [Foundry](https://book.getfoundry.sh/getting-started/installation) (`forge`, `cast`)
- Node.js 18+ and npm
- A Sepolia RPC URL (for on-chain scripts/reads)

### 1) Clone and configure

```bash
git clone https://github.com/Hassan5737/token-vesting.git
cd token-vesting
```

Create a local `.env` from the example (never commit secrets):

```bash
cp .env.example .env
```

`.env.example` variables:

```env
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

The Makefile also reads `TOKEN_ADDRESS`, `BENEFICIARY_ADDRESS`, `TOTAL_AMOUNT`, and `CONTRACT_ADDRESS` from the environment for deploy/verify/fund commands.

### 2) Smart contract

```bash
forge install
forge build
forge test
forge coverage --report summary
```

Useful Make targets (see `Makefile`):

```bash
make build
make test
make anvil
make deploy-sepolia
make verify-sepolia
make check-vesting-sepolia
make fund-vesting-sepolia
```

`make deploy-sepolia` / `make verify-sepolia` / `make fund-vesting-sepolia` require the relevant env vars to be set.

### 3) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend commands:

```bash
npm run dev      # local dev server
npm run lint     # ESLint
npm run test     # Vitest
npm run build    # typecheck + production build
```

The frontend is configured for the deployed Sepolia contract in `frontend/src/config/contracts.ts` and reads via public RPC fallbacks (no API key required for basic reads).

## Project Structure

```text
.
├── src/
│   └── TokenVesting.sol            # Vesting contract
├── script/
│   └── DeployTokenVesting.s.sol    # Foundry deploy script
├── test/
│   └── TokenVesting.t.sol          # Foundry test suite (20 tests)
├── frontend/
│   ├── src/
│   │   ├── components/             # Dashboard, timeline, simulator, release panel, UI
│   │   ├── config/                 # Contract addresses/ABI, wagmi config
│   │   ├── hooks/                  # On-chain read/write hooks
│   │   └── lib/                    # Vesting math + unit tests
│   ├── public/                     # Fonts and static assets
│   └── vercel.json                 # SPA rewrite for Vercel
├── docs/images/                    # README screenshots (live site)
├── foundry.toml
├── Makefile
└── README.md
```

## Security Considerations and Limitations

- **Not audited.** This is a portfolio/testnet project, not production-audited financial infrastructure.
- **Testnet demo, not funded.** On-chain balance is currently `0` USDC and no release has occurred; the UI and contract support release, but there is nothing to release right now.
- **Single beneficiary, single schedule.** The contract is purpose-built for one beneficiary and one vesting plan (no admin, no revoke, no pause, no cliff/beneficiary changes).
- **Permissionless `release()` is intentional.** Anyone can trigger a release, but tokens can only go to the configured beneficiary.
- **Token compatibility assumption.** The contract uses `SafeERC20` and was designed around a standard 6-decimal ERC-20 (USDC). Non-standard tokens still require careful review.
- **Public RPC dependency.** The frontend relies on public Sepolia RPC endpoints with fallback/ranking; RPC outages or rate limits can delay reads.
- **No backend/indexer.** Release history is derived from on-chain logs scanned from the deploy block.

## Design Decisions

- **Interval-based vesting (90 days) instead of per-second dripping:** matches the product requirement and makes unlocks easy to reason about.
- **Permissionless release:** removes operator dependency; the worst case is someone paying gas to send already-vested tokens to the rightful beneficiary.
- **`SafeERC20`:** safer token transfer handling than a raw ERC-20 call.
- **Reads without wallet:** public RPC fallback means anyone can inspect the state without connecting a wallet.
- **Simulator uses the same formula:** the UI can explain "what happens at month 6?" without pretending a local simulation is on-chain truth.
- **Honest empty state:** the UI shows "not funded / before cliff / nothing releasable" instead of fake demo numbers.

## More Web3 Projects

- [CrowdFund](https://crowd-fund-dapp-seven.vercel.app/) - milestone-based crowdfunding with on-chain contribution tracking. ([Repo](https://github.com/Hassan5737/crowd-fund-dapp))
- [DeFi Savings](https://defi-savings.vercel.app/) - savings vault style DeFi app focused on deposits and yield flow. ([Repo](https://github.com/Hassan5737/defi-savings))
- [NFT Marketplace](https://nft-marketplace-vert-zeta.vercel.app/) - NFT listing and purchase flow with wallet-connected UX. ([Repo](https://github.com/Hassan5737/NFT-Marketplace))
- [Stablecoin](https://stablecoin-mu.vercel.app/) - stablecoin-focused Web3 project with contract-backed UI. ([Repo](https://github.com/Hassan5737/Stablecoin))

## Author

**Hassan Ahmed Hassan**  
GitHub: [@Hassan5737](https://github.com/Hassan5737)

## License

[MIT](./LICENSE) (c) 2026 Hassan Assad

[Back to top](#token-vesting)

