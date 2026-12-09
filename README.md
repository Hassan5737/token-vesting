# Token Vesting

A time-based ERC-20 token vesting smart contract built with Solidity and Foundry, featuring cliff-based unlocking, periodic token releases, and on-chain vesting calculations.

The project demonstrates how token allocations can be distributed to beneficiaries over a predefined schedule rather than being transferred all at once.

**Network:** Ethereum Sepolia  
**Contract:** [`0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22`](https://sepolia.etherscan.io/address/0xe1fd63b137bb4b2cf7c00e2aef767c5784f0ad22)  
**Verification:** Etherscan, Blockscout, and Sourcify  
**Tests:** 20 passing

---

## Table of Contents

- [Overview](#overview)
- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [How Token Vesting Works](#how-token-vesting-works)
  - [Vesting Schedule](#vesting-schedule)
  - [Cliff Period](#cliff-period)
  - [Vesting Intervals](#vesting-intervals)
  - [Vested and Releasable Amounts](#vested-and-releasable-amounts)
- [Contract Architecture](#contract-architecture)
- [Core Functions](#core-functions)
- [Vesting Calculation](#vesting-calculation)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Deployment](#deployment)
- [Deployed Contract](#deployed-contract)
- [Contract Verification](#contract-verification)
- [Security Considerations and Limitations](#security-considerations-and-limitations)
- [Getting Started](#getting-started)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

Token Vesting is a smart contract that controls how ERC-20 tokens are distributed over time.

Instead of giving a beneficiary immediate access to an entire token allocation, the contract releases tokens according to a predefined schedule.

The implementation supports:

- A designated ERC-20 token.
- A specific beneficiary.
- A configurable vesting start timestamp.
- A cliff period before tokens become claimable.
- Periodic vesting based on fixed 90-day intervals.
- On-chain calculations of vested and releasable amounts.
- Permissionless release execution, with tokens always sent to the designated beneficiary.

The contract uses Solidity and OpenZeppelin's ERC-20 interface, with Foundry for development and testing.

## The Problem

Token allocations are commonly used for team compensation, contributor incentives, and long-term project commitments.

Transferring an entire allocation immediately creates several problems:

- Beneficiaries can access all allocated tokens at once.
- Projects cannot enforce gradual token distribution.
- Token release schedules become dependent on manual execution.
- There is no automatic on-chain enforcement of vesting conditions.

A vesting mechanism addresses these problems by enforcing the release schedule through smart contract logic.

## The Solution

This project implements a time-based ERC-20 vesting contract.

The contract stores the token allocation and its vesting parameters, calculates how many tokens have vested based on the current block timestamp, and allows the beneficiary's vested tokens to be released.

The key design principle is separating two concepts:

1. **Vested amount:** The total allocation that has become unlocked according to the schedule.
2. **Released amount:** The portion that has already been transferred to the beneficiary.

The difference between them represents the tokens currently available for release.

---

## How Token Vesting Works

### Vesting Schedule

A vesting schedule defines when and how an allocated token amount becomes available.

This implementation uses the following parameters:

| Parameter | Description |
|---|---|
| `token` | ERC-20 token being vested |
| `beneficiary` | Address that receives released tokens |
| `start` | Vesting start timestamp |
| `cliff` | Timestamp at which the cliff period ends |
| `duration` | Total vesting duration |
| `interval` | Fixed period between vesting increments |
| `totalAmount` | Total token allocation |
| `released` | Total tokens already released |

### Cliff Period

The cliff is an initial period during which no tokens can be released.

Before the cliff timestamp, the vested amount is zero.

Once the cliff is reached, the beneficiary becomes eligible to release the amount accrued under the vesting calculation.

In this implementation, the cliff duration is provided in months and converted into seconds using a 30-day month.

The cliff is a release threshold; it does not independently define the vesting rate.

### Vesting Intervals

After the vesting start, the contract calculates accrued vesting using fixed 90-day intervals.

The vesting duration is divided into these intervals to determine how much of the allocation has vested.

For example, with a 12-month vesting duration:

- Total duration: 360 days.
- Vesting interval: 90 days.
- Total vesting intervals: 4.
- Each completed interval accounts for 25% of the allocation.

With a three-month cliff, the first 25% becomes releasable when the cliff is reached.

### Vested and Releasable Amounts

These values represent different stages of the token allocation.

**Vested Amount**

The cumulative number of tokens unlocked by the vesting schedule.

**Releasable Amount**

The number of unlocked tokens that have not yet been transferred.

The calculation is:

`releasableAmount = vestedAmount - released`

This distinction ensures that previously released tokens are not counted as available again.

---

## Contract Architecture

The contract follows a straightforward design:

1. The constructor receives the ERC-20 token, beneficiary, start timestamp, cliff duration, total duration, and allocation amount.
2. The vesting parameters are stored.
3. `vestedAmount()` calculates the cumulative unlocked allocation using `block.timestamp`.
4. `releasableAmount()` subtracts previously released tokens from the vested amount.
5. `release()` transfers the available amount to the beneficiary and updates the released accounting.

### State Variables

| Variable | Purpose |
|---|---|
| `token` | ERC-20 token interface |
| `beneficiary` | Recipient of released tokens |
| `cliff` | Absolute cliff timestamp |
| `start` | Vesting start timestamp |
| `duration` | Total vesting duration in seconds |
| `interval` | Fixed 90-day vesting interval |
| `totalAmount` | Total allocation |
| `released` | Cumulative released amount |

---

## Core Functions

### `constructor()`

Initializes the vesting contract.

It validates that:

- The cliff duration does not exceed the total vesting duration.
- The total vesting duration is greater than zero.
- The allocation amount is greater than zero.

It then stores the supplied parameters and converts the month-based durations into seconds.

### `vestedAmount()`

Calculates the cumulative number of tokens unlocked at the current timestamp.

The function handles three cases:

- Before the cliff: returns zero.
- At or after the end of the vesting duration: returns the full allocation.
- During the vesting period: calculates the number of completed intervals and the corresponding vested amount.

This function is read-only and does not modify contract state.

### `releasableAmount()`

Returns the amount currently available for release.

It subtracts the amount already released from the cumulative vested amount.

### `release()`

Transfers the currently releasable amount to the designated beneficiary.

The function:

1. Checks that the cliff has been reached.
2. Calculates the unreleased vested amount.
3. Rejects execution if no tokens are available.
4. Updates the released accounting.
5. Transfers the tokens to the beneficiary.

The function is permissionless: anyone can trigger it, but the destination is always the configured beneficiary.

---

## Vesting Calculation

The contract uses completed 90-day intervals to calculate the vested allocation.

During the vesting period:

```solidity
uint256 timeFromStart = block.timestamp - start;
uint256 totalIntervals = timeFromStart / interval;
uint256 totalVestingIntervals = duration / interval;

return (totalAmount * totalIntervals) / totalVestingIntervals;
```

The calculation uses integer division, so incomplete intervals do not contribute to the vested amount.

At the end of the vesting duration, the contract returns the full allocation to account for any rounding or interval-boundary differences.

### Example

Consider the following hypothetical schedule:

| Parameter | Value |
|---|---:|
| Total allocation | 100 tokens |
| Vesting duration | 12 months |
| Cliff duration | 3 months |
| Vesting interval | 90 days |
| Number of intervals | 4 |
| Allocation per interval | 25 tokens |

The resulting schedule is:

| Time from start | Cumulative vested amount |
|---|---:|
| Before the 3-month cliff | 0 tokens |
| At the 3-month cliff | 25 tokens |
| At 6 months | 50 tokens |
| At 9 months | 75 tokens |
| At 12 months | 100 tokens |

The releasable amount is reduced by any tokens previously released.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Solidity | Smart contract implementation |
| Foundry | Development, compilation, and testing |
| Forge | Test execution and contract deployment |
| Cast | Blockchain interaction and ABI encoding |
| OpenZeppelin Contracts | Standard ERC-20 interface |
| Ethereum Sepolia | Deployment and testing network |
| Etherscan | Contract source verification |
| Blockscout | Additional contract verification |
| Sourcify | Source-code verification |

---

## Project Structure

```text
token-vesting/
├── lib/
│   ├── forge-std/
│   └── openzeppelin-contracts/
├── script/
├── src/
│   └── TokenVesting.sol
├── test/
│   └── TokenVesting.t.sol
├── .env.example
├── .gitignore
├── foundry.lock
├── foundry.toml
├── Makefile
└── README.md
```

| Path | Description |
|---|---|
| `src/TokenVesting.sol` | Main vesting smart contract |
| `test/TokenVesting.t.sol` | Foundry test suite |
| `lib/forge-std/` | Foundry testing utilities |
| `lib/openzeppelin-contracts/` | OpenZeppelin contract dependencies |
| `foundry.toml` | Foundry configuration |
| `Makefile` | Deployment and verification commands |
| `.env.example` | Environment variable template |

---

## Testing

The contract was tested using Foundry.

The test suite covers constructor validation, vesting calculations, cliff behavior, release execution, and failure conditions.

### Test Results

```text
Ran 20 tests

20 passed
0 failed
0 skipped
```

### Test Coverage

| Metric | Coverage |
|---|---:|
| Lines | 100% |
| Statements | 100% |
| Branches | 87.50% |
| Functions | 100% |

### Covered Scenarios

- Correct initialization of constructor parameters.
- Zero vested amount before the cliff.
- Zero vested amount before the first completed interval.
- Correct vesting calculation after completed intervals.
- Vesting amount remains unchanged between intervals.
- Full vesting after the vesting duration ends.
- Correct releasable amount calculation.
- Released tokens are excluded from future releasable calculations.
- Successful token release to the beneficiary.
- Permissionless release execution.
- Rejection of release attempts before the cliff.
- Rejection when no tokens are available.
- Rejection of zero allocation.
- Rejection of zero vesting duration.
- Rejection when cliff duration exceeds total vesting duration.

The test suite uses Foundry's testing utilities to control timestamps and simulate different points in the vesting schedule.

---

## Deployment

The contract was deployed to the Ethereum Sepolia test network using Foundry's `forge create` command and a Makefile-based deployment workflow.

The deployment configuration uses environment variables for network and verification credentials, while the deployer account is accessed through Foundry's encrypted keystore.

### Deployment Configuration

| Parameter | Value |
|---|---|
| Network | Ethereum Sepolia |
| Chain ID | `11155111` |
| Solidity compiler | `0.8.37` |
| Deployer | `0x708f5b324aCcC61c9bfc30bF10653783e3680d4E` |
| ERC-20 token | Circle USDC Sepolia |
| Beneficiary | `0xeAcE4A5a0080d60aeCE321949D158bE53D450Bc1` |
| Start timestamp | `1796789565` |
| Cliff duration | 3 months |
| Total vesting duration | 12 months |
| Allocation | `100000000` base units |

The USDC token uses 6 decimals, so the configured allocation of `100000000` base units represents **100 USDC**.

### Deployment Transaction

**Contract Address**

[`0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22`](https://sepolia.etherscan.io/address/0xe1fd63b137bb4b2cf7c00e2aef767c5784f0ad22)

**Deployment Transaction**

[`0x51ae1e44691aeb2f603f70f1fa5e8cca395f475ffdd68b9fedf1be78aff8c37e`](https://sepolia.etherscan.io/tx/0x51ae1e44691aeb2f603f70f1fa5e8cca395f475ffdd68b9fedf1be78aff8c37e)

**Deployer Address**

[`0x708f5b324aCcC61c9bfc30bF10653783e3680d4E`](https://sepolia.etherscan.io/address/0x708f5b324aCcC61c9bfc30bF10653783e3680d4E)

**Funding Token — Circle USDC Sepolia**

[`0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`](https://sepolia.etherscan.io/address/0x1c7d4b196cb0c7b01d743fbc6116a902379c7238)

---

## Contract Verification

The deployed contract source code was successfully verified on three blockchain explorers and verification platforms.

| Platform | Status | Link |
|---|---|---|
| Etherscan | Verified | [View verified source](https://sepolia.etherscan.io/address/0xe1fd63b137bb4b2cf7c00e2aef767c5784f0ad22#code) |
| Blockscout | Verified | [View contract](https://eth-sepolia.blockscout.com/address/0xe1fd63b137bb4b2cf7c00e2aef767c5784f0ad22) |
| Sourcify | Verification submitted; deployment reported as already verified | [View verification repository](https://repo.sourcify.dev/contracts/full_match/11155111/0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22/) |

The verification process used the same compiler configuration and ABI-encoded constructor parameters as the deployment.

---

## Security Considerations and Limitations

This project is an educational implementation designed to demonstrate token vesting mechanics. It has not undergone an independent security audit.

Important implementation considerations:

- **Token funding:** Deploying the contract does not automatically transfer the allocation into it. The contract must hold enough ERC-20 tokens before releases can succeed.
- **Fixed interval:** The vesting interval is fixed at 90 days rather than being configurable.
- **Month approximation:** Month-based inputs are converted using 30 days per month. This is a fixed-duration approximation, not calendar-month arithmetic.
- **Single beneficiary:** The implementation supports one beneficiary and one token allocation per contract.
- **No revocation:** The current implementation does not provide a mechanism for revoking or cancelling a vesting schedule.
- **ERC-20 compatibility:** The implementation uses the ERC-20 interface directly. Production deployments should consider handling tokens that return `false` or do not return a value, for example through OpenZeppelin's `SafeERC20`.
- **Rounding:** Integer division can leave fractional base units unvested during intermediate calculations. The final vesting condition returns the full allocation.

These limitations are documented to distinguish the learning implementation from a production-ready vesting system.

---

## Getting Started

### Prerequisites

- Git
- Foundry
- Solidity-compatible development environment

### Clone the Repository

```bash
git clone https://github.com/Hassan5737/token-vesting.git
cd token-vesting
```

### Install Dependencies

```bash
forge install
```

### Build

```bash
forge build
```

### Run Tests

```bash
forge test -vv
```

### Generate Coverage Report

```bash
forge coverage
```

### Deployment and Verification

The project includes a Makefile for deployment and source verification.

Create a local `.env` file based on `.env.example`, configure the required values, and use the corresponding Makefile targets.

Do not commit `.env` or expose private keys and API credentials.

---

## Future Improvements

Potential improvements include:

- Integrating OpenZeppelin `SafeERC20`.
- Adding support for multiple beneficiaries and allocations.
- Making vesting intervals configurable.
- Supporting revocable and non-revocable schedules.
- Adding vesting events for easier off-chain tracking.
- Supporting more flexible vesting strategies.
- Expanding fuzz and invariant testing.
- Adding additional access-control and funding validations.

---

## Author

**Hassan Ahmed Hassan**

Software Engineer focused on Backend Engineering, Blockchain Development, and Web3 systems.

- GitHub: [Hassan5737](https://github.com/Hassan5737)
- LinkedIn: [Hassan Ahmed](https://linkedin.com/in/hassan-ahmed-assad/)

---

*Built as part of my ongoing journey in Solidity, smart contract engineering, and Ethereum development.*