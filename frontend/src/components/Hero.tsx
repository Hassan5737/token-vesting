import { motion, useReducedMotion } from 'framer-motion';
import { CopyButton } from './CopyButton';
import { Icons } from './Icons';
import { EXPLORERS, VESTING_ADDRESS } from '../config/contracts';
import { formatAddress } from '../lib/format';

type HeroProps = {
  funded: boolean | null;
  loading: boolean;
};

export function Hero({ funded, loading }: HeroProps) {
  const reduce = useReducedMotion();

  return (
    <header className="relative border-b border-ink-100/10 pb-12 pt-8 md:pb-16 md:pt-10">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-100/15 bg-ink-100/[0.03] px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-ink-200">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-400" aria-hidden="true" />
              SEPOLIA
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-moss-400/30 bg-moss-400/10 px-3 py-1 font-mono text-[11px] tracking-[0.16em] text-moss-400">
              <Icons.Shield className="h-3 w-3" />
              VERIFIED
            </span>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] tracking-[0.16em] ${
                loading
                  ? 'border-ink-100/15 bg-ink-100/[0.03] text-ink-300'
                  : funded
                    ? 'border-ember-400/30 bg-ember-400/10 text-ember-300'
                    : 'border-danger-400/30 bg-danger-400/10 text-danger-400'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  loading ? 'bg-ink-300' : funded ? 'bg-ember-400' : 'bg-danger-400'
                }`}
                aria-hidden="true"
              />
              {loading ? 'CHECKING FUNDING' : funded ? 'FUNDED' : 'NOT FULLY FUNDED'}
            </span>
          </motion.div>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 font-mono text-[11px] uppercase tracking-[0.28em] text-ink-300"
          >
            A public vesting ledger
          </motion.p>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-4xl font-display text-[2.6rem] leading-[0.96] tracking-[-0.02em] text-ink-100 sm:text-6xl lg:text-[4.6rem]"
          >
            100 USDC, released
            <span className="block text-ember-300">on a clock no one can rush.</span>
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 max-w-2xl text-base leading-7 text-ink-300 sm:text-lg"
          >
            This dashboard reads a verified ERC-20 vesting contract on Ethereum Sepolia. It locks a
            fixed USDC allocation for one beneficiary and releases it in 90-day steps after a
            3-month cliff. Anyone can trigger a release. The funds only ever go to the beneficiary.
          </motion.p>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md border-t border-ink-100/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Vesting contract</p>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="font-mono text-sm tracking-[0.02em] text-ink-100 sm:text-[15px]">
              <span className="sm:hidden">{formatAddress(VESTING_ADDRESS, 6)}</span>
              <span className="hidden sm:inline">{VESTING_ADDRESS}</span>
            </p>
            <CopyButton value={VESTING_ADDRESS} label="contract address" />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm">
            {Object.values(EXPLORERS).map((explorer) => (
              <a
                key={explorer.name}
                href={explorer.address}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-ink-300 transition hover:text-ink-100"
              >
                <span>{explorer.name}</span>
                <Icons.ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
          <p className="mt-8 max-w-sm text-sm leading-6 text-ink-400">
            Read-only on load. Connect a wallet only when you want to trigger a release.
          </p>
        </motion.div>
      </div>
    </header>
  );
}
