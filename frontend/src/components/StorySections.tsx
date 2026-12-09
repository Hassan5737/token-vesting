import { SectionLabel } from './SectionLabel';

const steps = [
  {
    number: '01',
    title: 'Tokens are locked',
    text: 'The contract holds a fixed USDC allocation for one beneficiary. The amount and schedule were set at deployment and cannot be changed.',
  },
  {
    number: '02',
    title: 'Time unlocks them',
    text: 'Nothing is releasable before the 3-month cliff. After that, vested value increases in fixed 90-day steps until the full amount is vested at 12 months.',
  },
  {
    number: '03',
    title: 'Anyone can release',
    text: 'When value is available, anyone can call release(). The contract calculates the amount due and sends it to the beneficiary address, never to the caller.',
  },
];

const limits = [
  'Testnet only. This contract runs on Ethereum Sepolia and uses test USDC, not real funds.',
  'Unaudited. The code is verified and tested, but it has not been professionally audited.',
  'Fixed schedule. The 90-day interval and 30-day month convention are hard-coded into the contract.',
  'Single beneficiary. One address receives the full allocation. There is no role management or split payout.',
  'No revocation. Once deployed, the schedule cannot be paused, changed, or revoked.',
  'Funding is separate. The contract must hold enough USDC to cover a release, or the transfer will revert.',
  'Plain ERC-20 transfer. The contract uses transfer() directly and does not use SafeERC20.',
];

export function StorySections() {
  return (
    <>
      <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="how-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
          <div>
            <SectionLabel index="06" label="How it works" />
            <h2 id="how-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
              A simple rule, enforced by code.
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-ink-300">
              Vesting turns a promise into a schedule. The contract does not rely on trust, manual
              payouts, or an admin deciding when to send funds.
            </p>
          </div>

          <div className="grid gap-0 border-t border-ink-100/10">
            {steps.map((step) => (
              <div key={step.number} className="grid gap-4 border-b border-ink-100/10 py-6 sm:grid-cols-[72px_minmax(0,1fr)]">
                <span className="font-mono text-sm tracking-[0.16em] text-ember-400">{step.number}</span>
                <div>
                  <h3 className="text-lg font-medium text-ink-100">{step.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-300">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="why-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
          <div>
            <SectionLabel index="07" label="Why vesting" />
            <h2 id="why-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
              The problem it solves.
            </h2>
          </div>
          <div className="max-w-2xl">
            <p className="text-lg leading-8 text-ink-200">
              A lump-sum token grant creates the wrong incentive: the recipient can leave immediately,
              and the team has no leverage after the transfer.
            </p>
            <p className="mt-5 text-base leading-7 text-ink-300">
              Vesting spreads that grant over time. It makes commitment visible. The beneficiary earns
              the allocation by staying through the schedule, and everyone can verify the same rule on
              chain. No spreadsheets, no manual releases, no private agreement that only one side can
              see.
            </p>
            <div className="mt-8 border-l border-ember-400/40 pl-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ember-300">In this contract</p>
              <p className="mt-3 text-sm leading-7 text-ink-300">
                100 USDC vests over 12 months with a 3-month cliff and 90-day unlocks. The math is
                deterministic: given the same timestamp, the contract and this page produce the same result.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="limits-heading">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
          <div>
            <SectionLabel index="08" label="Honest limitations" />
            <h2 id="limits-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
              What this is, and what it is not.
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-ink-300">
              A good demo is clear about its boundaries. These are deliberate constraints of this
              contract and deployment.
            </p>
          </div>
          <ul className="space-y-0 border-t border-ink-100/10">
            {limits.map((limit) => (
              <li key={limit} className="flex gap-4 border-b border-ink-100/10 py-4 text-sm leading-7 text-ink-300">
                <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-ember-400/80" aria-hidden="true" />
                <span>{limit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
