import { SectionLabel } from './SectionLabel';
import { Icons } from './Icons';
import { EXPLORERS } from '../config/contracts';
import { formatAddress, formatDateTime, formatTokenAmount } from '../lib/format';
import { useReleaseHistory } from '../hooks/useReleaseHistory';
import type { VestingSnapshot } from '../types/vesting';

type ReleaseHistoryProps = {
  snapshot?: VestingSnapshot;
};

export function ReleaseHistory({ snapshot }: ReleaseHistoryProps) {
  const { data, isLoading, error, refetch, isFetching } = useReleaseHistory(snapshot?.token);

  return (
    <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="history-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="05" label="Release history" />
          <h2 id="history-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
            Every transfer, on record.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-300">
            Release events are reconstructed from ERC-20 Transfer logs sent by the vesting contract.
            This list is derived from public RPC data, not a private indexer.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-2 self-start border border-ink-100/15 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-ink-200 transition hover:border-ember-400/40 hover:text-ink-100"
        >
          <Icons.Refresh className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          REFRESH
        </button>
      </div>

      <div className="mt-10 border border-ink-100/10 bg-base-950/40">
        {isLoading ? (
          <div className="space-y-3 p-6">
            <div className="h-10 animate-pulse bg-ink-100/[0.05]" />
            <div className="h-10 animate-pulse bg-ink-100/[0.04]" />
            <div className="h-10 animate-pulse bg-ink-100/[0.03]" />
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="border border-danger-400/20 bg-danger-400/[0.06] p-4">
              <p className="text-sm font-medium text-ink-100">Could not load transfer history</p>
              <p className="mt-2 text-sm leading-6 text-ink-300">
                The public RPC may limit log queries or be temporarily unavailable. The vesting
                contract state above is still the source of truth.
              </p>
              <p className="mt-2 font-mono text-[11px] text-ink-400">
                {error instanceof Error ? error.message : 'Unknown error'}
              </p>
            </div>
          </div>
        ) : data && data.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <caption className="sr-only">Token release history</caption>
              <thead>
                <tr className="border-b border-ink-100/10 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-400">
                  <th className="px-5 py-4 font-normal">Date</th>
                  <th className="px-5 py-4 font-normal">Amount</th>
                  <th className="px-5 py-4 font-normal">Beneficiary</th>
                  <th className="px-5 py-4 font-normal">Transaction</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={`${item.hash}-${item.blockNumber.toString()}`} className="border-b border-ink-100/[0.06] text-ink-300">
                    <td className="px-5 py-4 font-mono text-xs text-ink-400">
                      {item.timestamp ? formatDateTime(item.timestamp) : `Block ${item.blockNumber.toString()}`}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums text-ink-100">
                      {formatTokenAmount(item.amount, snapshot?.decimals ?? 6)} {snapshot?.symbol ?? 'USDC'}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-ink-300">
                      <span className="sm:hidden">{formatAddress(item.beneficiary, 6)}</span>
                      <span className="hidden sm:inline">{item.beneficiary}</span>
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={EXPLORERS.etherscan.tx(item.hash)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 font-mono text-xs text-ink-200 underline decoration-ink-100/20 underline-offset-4 hover:text-ink-100"
                      >
                        {formatAddress(item.hash, 8)}
                        <Icons.ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto max-w-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-ink-100/10 bg-ink-100/[0.03]">
                <Icons.Clock className="h-5 w-5 text-ink-400" />
              </div>
              <p className="mt-5 font-display text-2xl text-ink-100">No releases yet</p>
              <p className="mt-3 text-sm leading-6 text-ink-400">
                This is expected. The cliff has not passed, so no tokens have been released from this
                contract. When a release happens, the transfer will appear here.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
