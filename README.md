# Token Vesting

A Solidity-based token vesting smart contract for managing the gradual release of ERC-20 tokens over a predefined period.

The project explores how token allocation can be locked and released according to a transparent, time-based vesting schedule, including cliff periods and claimable token calculations.

## Table of Contents

- [Overview](#overview)
- [Why Token Vesting?](#why-token-vesting)
- [Core Concepts](#core-concepts)
  - [Vesting Schedule](#vesting-schedule)
  - [Cliff Period](#cliff-period)
  - [Vesting Period](#vesting-period)
  - [Vested Amount](#vested-amount)
  - [Releasable Amount](#releasable-amount)
- [Planned Contract Design](#planned-contract-design)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Development Roadmap](#development-roadmap)
- [Author](#author)

---

## Overview

Token vesting is a mechanism that distributes allocated tokens over time instead of making the entire allocation available immediately.

It is commonly used in token distribution plans for project teams, contributors, advisors, and other stakeholders.

This project implements the core mechanics of a token vesting schedule using Solidity and Foundry.

The goal is to build a contract that tracks an allocated token amount, calculates how many tokens have vested over time, and allows beneficiaries to release the amount currently available to them.

## Why Token Vesting?

Distributing all allocated tokens at once can create misaligned incentives and allow recipients to access their entire allocation immediately.

A vesting schedule introduces time-based restrictions.

It helps projects:

- Align long-term incentives with project development.
- Gradually distribute tokens to team members and contributors.
- Define transparent token release conditions.
- Enforce allocation schedules directly through smart contracts.

## Core Concepts

### Vesting Schedule

A vesting schedule defines how an allocated token amount becomes available over a specified period.

Instead of unlocking the full allocation immediately, tokens become vested according to predefined timing rules.

### Cliff Period

The cliff is an initial period during which no tokens become available for release.

Once the cliff is reached, the vesting schedule can begin making tokens available according to its defined rules.

### Vesting Period

The vesting period is the duration over which the allocated tokens become vested.

For a linear vesting schedule, the vested amount increases proportionally with elapsed time after the cliff.

### Vested Amount

The vested amount represents the total number of tokens that have become available to the beneficiary according to the vesting schedule at a given point in time.

### Releasable Amount

The releasable amount is the portion of vested tokens that has not already been released.

Conceptually:

`Releasable Amount = Vested Amount - Released Amount`

This distinction is important because vested tokens may remain unclaimed in the contract until the beneficiary releases them.

## Planned Contract Design

The implementation is being developed around the following responsibilities:

- Store the underlying ERC-20 token.
- Define the beneficiary and allocated token amount.
- Store the vesting start time, cliff, and vesting duration.
- Calculate the vested amount at a given timestamp.
- Calculate the currently releasable amount.
- Allow the beneficiary to release available tokens.
- Track previously released tokens to prevent duplicate claims.

The exact implementation and validation rules will be documented as the contract evolves.

## Technology Stack

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| Foundry | Development, compilation, and testing |
| Forge | Automated testing |
| Cast | Blockchain interaction |
| OpenZeppelin Contracts | ERC-20 interfaces and token utilities |
| Ethereum | Smart contract platform |

## Project Structure

```text
token-vesting/
├── lib/
│   ├── forge-std/
│   └── openzeppelin-contracts/
├── src/
│   └── TokenVesting.sol
├── test/
│   └── TokenVesting.t.sol
├── script/
├── .gitignore
├── foundry.toml
├── foundry.lock
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Foundry

### Clone the Repository

```bash
git clone https://github.com/Hassan5737/token-vesting.git
cd token-vesting
```

### Build

```bash
forge build
```

### Run Tests

```bash
forge test -vv
```

## Development Roadmap

- [x] Initialize the Foundry project.
- [x] Configure OpenZeppelin dependencies.
- [x] Prepare the project structure.
- [ ] Implement vesting state and constructor.
- [ ] Implement vested amount calculation.
- [ ] Implement releasable amount calculation.
- [ ] Implement token release functionality.
- [ ] Add comprehensive Foundry tests.
- [ ] Analyze edge cases and improve contract safety.
- [ ] Deploy to a testnet.
- [ ] Verify the deployed contract.
- [ ] Document deployment details and test results.

## Author

**Hassan Ahmed Hassan**

Software Engineer focused on Backend Engineering, Blockchain Development, and Web3 systems.

- GitHub: [Hassan5737](https://github.com/Hassan5737)
- LinkedIn: [Hassan Ahmed](https://linkedin.com/in/hassan-ahmed-assad/)

---

Building and exploring smart contract systems, one project at a time.