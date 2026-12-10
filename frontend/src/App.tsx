import { Hero } from './components/Hero';
import { Dashboard } from './components/Dashboard';
import { Timeline } from './components/Timeline';
import { Simulator } from './components/Simulator';
import { ReleasePanel } from './components/ReleasePanel';
import { ReleaseHistory } from './components/ReleaseHistory';
import { StorySections } from './components/StorySections';
import { useVesting } from './hooks/useVesting';
import { useNow } from './hooks/useNow';
import { fundingState } from './lib/vesting';

export default function App() {
  const { data, isLoading, error, refetch, isFetching } = useVesting();
  const now = useNow(1000);
  const funding = data ? fundingState(data.totalAmount, data.released, data.tokenBalance) : null;
  const loadError = error instanceof Error ? error.message : null;

  return (
    <div className="min-h-screen bg-base-900 text-ink-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] bg-[radial-gradient(ellipse_70%_60%_at_20%_0%,rgba(232,168,106,0.12),transparent_70%),radial-gradient(ellipse_40%_40%_at_80%_10%,rgba(216,154,140,0.08),transparent_70%)]" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-20 sm:px-8 lg:px-10">
        <Hero funded={funding ? funding.funded : null} loading={isLoading && !data} />
        <main id="main-content">
          <Dashboard
            snapshot={data}
            now={now}
            loading={isLoading || isFetching}
            error={loadError}
            onRetry={() => {
              void refetch();
            }}
          />
          <Timeline snapshot={data} now={now} />
          <Simulator snapshot={data} />
          <ReleasePanel
            snapshot={data}
            now={now}
            onSettled={() => {
              void refetch();
            }}
          />
          <ReleaseHistory snapshot={data} />
          <StorySections />
        </main>

        <footer className="py-10">
          <div className="flex flex-col gap-6 border-t border-ink-100/10 pt-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-2xl text-ink-100">Token Vesting</p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-400">
                Built by Hassan Ahmed. A read-only dashboard for a verified ERC-20 vesting contract on Ethereum Sepolia.
              </p>
              <p className="mt-4 font-mono text-[11px] tracking-[0.08em] text-ink-500">
                Contract: 0xe1Fd63B137bb4B2Cf7c00E2Aef767C5784F0AD22
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-300">
              <a href="https://github.com/Hassan5737/token-vesting" target="_blank" rel="noreferrer" className="hover:text-ink-100">
                Repository
              </a>
              <a href="https://github.com/Hassan5737" target="_blank" rel="noreferrer" className="hover:text-ink-100">
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/hassan-ahmed-assad/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink-100"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
