import { SectionLabel } from './SectionLabel';
import { StatCards } from './StatCards';
import { VestingMeter } from './VestingMeter';
import { Countdown } from './Countdown';
import { Icons } from './Icons';
import type { VestingSnapshot } from '../types/vesting';
import { fundingState, nextUnlockAt } from '../lib/vesting';
import { formatDateTime, formatTokenAmount } from '../lib/format';

type DashboardProps = {
  snapshot?: VestingSnapshot;
  now: number;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export function Dashboard({ snapshot, now, loading, error, onRetry }: DashboardProps) {
  const nowBig = BigInt(now);
  const funded = snapshot ? fundingState(snapshot.totalAmount, snapshot.released, snapshot.tokenBalance) : null;
  const nextUnlock = snapshot ? nextUnlockAt(nowBig, snapshot) : null;
  const cliffReached = snapshot ? nowBig >= snapshot.cliff : false;
  const fullyVested = snapshot ? nowBig >= snapshot.start + snapshot.duration : false;

  return (
    <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="dashboard-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="01" label="Live dashboard" />
          <h2 id="dashboard-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
            The schedule, measured against now.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-300">
            Values below are read directly from the contract and the USDC token on Sepolia. The page
            refreshes automatically.
          </p>
        </div>
        <div className="font-mono text-[11px] tracking-[0.16em] text-ink-400">
          {loading ? 'SYNCING...' : error ? 'READ FAILED' : 'LIVE ON SEPOLIA'}
        </div>
      </div>

      {error ? (
        <div className="mt-8 border border-danger-400/25 bg-danger-400/[0.06] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-3">
              <Icons.Alert className="mt-0.5 h-4 w-4 flex-none text-danger-400" />
              <div>
                <p className="text-sm font-medium text-ink-100">Could not read contract data</p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-300">
                  The public RPC endpoints did not respond in time. This does not affect the
                  contract. Check your connection and try again.
                </p>
                <p className="mt-2 font-mono text-[11px] text-ink-400">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 self-start border border-ink-100/15 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-ink-200 transition hover:border-ember-400/40 hover:text-ink-100"
            >
              <Icons.Refresh className="h-3.5 w-3.5" />
              RETRY
            </button>
          </div>
        </div>
      ) : null}

      {funded && !funded.funded && snapshot ? (
        <div className="mt-8 border border-ember-400/25 bg-ember-400/[0.06] p-5">
          <div className="flex gap-3">
            <Icons.Alert className="mt-0.5 h-4 w-4 flex-none text-ember-400" />
            <div>
              <p className="text-sm font-medium text-ink-100">Contract not fully funded</p>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-300">
                The contract currently holds{' '}
                <span className="font-mono text-ink-100">
                  {formatTokenAmount(snapshot.tokenBalance, snapshot.decimals)} {snapshot.symbol}
                </span>
                , but{' '}
                <span className="font-mono text-ink-100">
                  {formatTokenAmount(funded.required, snapshot.decimals)} {snapshot.symbol}
                </span>{' '}
                is still owed to the schedule. A release will revert until the contract balance
                covers the amount due. This is shown as-is from on-chain balances.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="border border-ink-100/10 bg-base-950/40 p-6 sm:p-8">
          {snapshot ? (
            <VestingMeter
              total={snapshot.totalAmount}
              vested={snapshot.vestedAmount}
              released={snapshot.released}
              releasable={snapshot.releasableAmount}
              symbol={snapshot.symbol}
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,340px)_1fr] lg:items-center">
              <div className="mx-auto aspect-square w-full max-w-[320px] animate-pulse rounded-full border border-ink-100/10 bg-ink-100/[0.03]" />
              <div className="space-y-4">
                <div className="h-4 w-40 animate-pulse bg-ink-100/[0.06]" />
                <div className="h-4 w-64 animate-pulse bg-ink-100/[0.06]" />
                <div className="h-4 w-52 animate-pulse bg-ink-100/[0.06]" />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Countdown
            target={Number(snapshot?.cliff ?? 0n)}
            label="Time to cliff"
            doneLabel="Cliff reached"
            note={snapshot ? `Cliff: ${formatDateTime(Number(snapshot.cliff))}` : 'Reading schedule...'}
          />
          <Countdown
            target={Number(nextUnlock ?? snapshot?.start ?? 0n)}
            label={fullyVested ? 'Schedule status' : cliffReached ? 'Time to next unlock' : 'Next milestone'}
            doneLabel={fullyVested ? 'Fully vested' : cliffReached ? 'Unlock available' : 'Cliff is next'}
            note={
              snapshot
                ? fullyVested
                  ? `Ended ${formatDateTime(Number(snapshot.start + snapshot.duration))}`
                  : nextUnlock
                    ? `Next: ${formatDateTime(Number(nextUnlock))}`
                    : 'No further unlocks'
                : 'Reading schedule...'
            }
          />
        </div>
      </div>

      <div className="mt-10">
        <StatCards
          total={snapshot?.totalAmount ?? 0n}
          vested={snapshot?.vestedAmount ?? 0n}
          released={snapshot?.released ?? 0n}
          releasable={snapshot?.releasableAmount ?? 0n}
          decimals={snapshot?.decimals ?? 6}
          symbol={snapshot?.symbol ?? 'USDC'}
          loading={loading && !snapshot}
        />
      </div>
    </section>
  );
}
