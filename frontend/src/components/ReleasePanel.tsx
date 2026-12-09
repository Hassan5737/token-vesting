import { useEffect, useMemo, useState } from 'react';
import {
  useAccount,
  useConnect,
  useDisconnect,
  usePublicClient,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { SectionLabel } from './SectionLabel';
import { Icons } from './Icons';
import { tokenVestingAbi } from '../config/abi';
import { EXPLORERS, VESTING_ADDRESS } from '../config/contracts';
import { formatAddress, formatTokenAmount } from '../lib/format';
import { fundingState } from '../lib/vesting';
import type { VestingSnapshot } from '../types/vesting';

type ReleasePanelProps = {
  snapshot?: VestingSnapshot;
  now: number;
  onSettled: () => void;
};

type TxPhase = 'idle' | 'simulating' | 'wallet' | 'pending' | 'confirmed' | 'failed';

function friendlyError(error: unknown): string {
  const message =
    typeof error === 'object' && error !== null && 'shortMessage' in error
      ? String((error as { shortMessage?: string }).shortMessage)
      : error instanceof Error
        ? error.message
        : 'Something went wrong.';

  const lower = message.toLowerCase();
  if (lower.includes('user rejected') || lower.includes('user denied')) {
    return 'Transaction was cancelled in your wallet.';
  }
  if (lower.includes('cliff not reached')) {
    return 'The cliff has not been reached yet. No tokens can be released before then.';
  }
  if (lower.includes('no tokens due')) {
    return 'There is nothing to release right now. The next unlock has not vested yet.';
  }
  if (lower.includes('insufficient funds') || lower.includes('exceeds balance')) {
    return 'The contract does not have enough USDC to cover this release.';
  }
  if (lower.includes('insufficient funds for gas')) {
    return 'Your wallet does not have enough Sepolia ETH to pay for gas.';
  }
  if (lower.includes('network') || lower.includes('chain')) {
    return 'Wallet is on the wrong network. Switch to Sepolia and try again.';
  }
  return message.split('\n')[0].slice(0, 180);
}

export function ReleasePanel({ snapshot, now, onSettled }: ReleasePanelProps) {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const publicClient = usePublicClient({ chainId: sepolia.id });
  const { writeContractAsync, data: hash, isPending: isWriting, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError, error: receiptError } = useWaitForTransactionReceipt({
    hash,
    chainId: sepolia.id,
    query: { enabled: Boolean(hash) },
  });

  const [phase, setPhase] = useState<TxPhase>('idle');
  const [localError, setLocalError] = useState<string | null>(null);

  const funding = snapshot ? fundingState(snapshot.totalAmount, snapshot.released, snapshot.tokenBalance) : null;
  const nowBig = BigInt(now);
  const beforeCliff = snapshot ? nowBig < snapshot.cliff : true;
  const nothingReleasable = snapshot ? snapshot.releasableAmount === 0n : true;
  const underfunded = funding ? !funding.funded : false;
  const wrongNetwork = isConnected && chainId !== sepolia.id;

  const disabledReason = useMemo(() => {
    if (!snapshot) return 'Loading contract data.';
    if (beforeCliff) return 'The cliff has not been reached yet. No tokens can be released before the cliff date.';
    if (nothingReleasable) return 'Nothing is releasable right now. The next 90-day unlock has not arrived yet.';
    if (underfunded) return 'The contract is not fully funded for the amount owed. A release would revert until it is funded.';
    return null;
  }, [snapshot, beforeCliff, nothingReleasable, underfunded]);

  const canRelease = Boolean(snapshot) && !disabledReason && !wrongNetwork;

  useEffect(() => {
    if (isConfirming) setPhase('pending');
    if (isSuccess) {
      setPhase('confirmed');
      onSettled();
    }
    if (isError) {
      setPhase('failed');
      setLocalError(friendlyError(receiptError));
    }
  }, [isConfirming, isSuccess, isError, receiptError, onSettled]);

  const handleRelease = async () => {
    if (!snapshot || !publicClient || !address) return;
    setLocalError(null);
    setPhase('simulating');
    try {
      const { request } = await publicClient.simulateContract({
        address: VESTING_ADDRESS,
        abi: tokenVestingAbi,
        functionName: 'release',
        account: address,
      });
      setPhase('wallet');
      await writeContractAsync(request);
      setPhase('pending');
    } catch (error) {
      setPhase('failed');
      setLocalError(friendlyError(error));
    }
  };

  const handleReset = () => {
    reset();
    setLocalError(null);
    setPhase('idle');
  };

  const connector = connectors[0];
  const statusLabel =
    phase === 'simulating'
      ? 'Simulating'
      : phase === 'wallet'
        ? 'Confirm in wallet'
        : phase === 'pending' || isConfirming
          ? 'Confirming'
          : phase === 'confirmed' || isSuccess
            ? 'Confirmed'
            : phase === 'failed'
              ? 'Failed'
              : 'Ready';

  return (
    <section className="border-b border-ink-100/10 py-14 md:py-18" aria-labelledby="release-heading">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="04" label="Release" />
          <h2 id="release-heading" className="font-display text-3xl tracking-[-0.02em] text-ink-100 sm:text-4xl">
            Trigger a release.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-300">
            Anyone can call <span className="font-mono text-ink-200">release()</span>. The contract
            calculates what is due and transfers it to the beneficiary. The caller cannot redirect funds.
          </p>
        </div>
        <div className="font-mono text-[11px] tracking-[0.16em] text-ink-400">
          STATUS: <span className="text-ink-200">{statusLabel.toUpperCase()}</span>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="border border-ink-100/10 bg-base-950/40 p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Release conditions</p>
          <div className="mt-6 space-y-4">
            <Condition label="Cliff reached" ok={!beforeCliff} detail={beforeCliff ? 'Waiting for the cliff date.' : 'Cliff date has passed.'} />
            <Condition label="Amount releasable" ok={!nothingReleasable} detail={snapshot ? `${formatTokenAmount(snapshot.releasableAmount, snapshot.decimals)} ${snapshot.symbol} available now.` : 'Loading...'} />
            <Condition label="Contract funded" ok={!underfunded} detail={underfunded && funding && snapshot ? `Short by ${formatTokenAmount(funding.deficit, snapshot.decimals)} ${snapshot.symbol}.` : 'Balance covers the amount owed.'} />
            <Condition label="Wallet network" ok={!wrongNetwork} detail={wrongNetwork ? 'Switch to Sepolia to continue.' : isConnected ? 'Connected to Sepolia.' : 'Connect a wallet to release.'} />
          </div>

          <div className="mt-8 border-t border-ink-100/10 pt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Beneficiary</p>
            <p className="mt-3 font-mono text-sm text-ink-100">
              {snapshot ? (
                <>
                  <span className="sm:hidden">{formatAddress(snapshot.beneficiary, 6)}</span>
                  <span className="hidden sm:inline">{snapshot.beneficiary}</span>
                </>
              ) : (
                'Loading...'
              )}
            </p>
            <p className="mt-3 text-sm leading-6 text-ink-400">
              Released funds are sent to this address by the contract. The connected wallet only pays gas.
            </p>
          </div>
        </div>

        <div className="border border-ink-100/10 bg-base-950/40 p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">Wallet action</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {isConnected ? (
              <>
                <span className="inline-flex items-center gap-2 border border-ink-100/15 bg-ink-100/[0.03] px-3 py-2 font-mono text-xs text-ink-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-moss-400" aria-hidden="true" />
                  {address ? formatAddress(address, 6) : 'Connected'}
                </span>
                <button
                  type="button"
                  onClick={() => disconnect()}
                  className="font-mono text-[11px] tracking-[0.12em] text-ink-400 underline decoration-ink-100/20 underline-offset-4 hover:text-ink-200"
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => connector && connect({ connector })}
                disabled={!connector || isConnecting}
                className="inline-flex items-center gap-2 border border-ink-100/20 px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-ink-100 transition hover:border-ember-400/50 hover:text-ember-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icons.Wallet className="h-4 w-4" />
                {isConnecting ? 'CONNECTING...' : 'CONNECT WALLET'}
              </button>
            )}

            {wrongNetwork ? (
              <button
                type="button"
                onClick={() => switchChain({ chainId: sepolia.id })}
                disabled={isSwitching}
                className="inline-flex items-center gap-2 border border-ember-400/30 bg-ember-400/10 px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-ember-300 transition hover:bg-ember-400/15 disabled:opacity-50"
              >
                {isSwitching ? 'SWITCHING...' : 'SWITCH TO SEPOLIA'}
              </button>
            ) : null}
          </div>

          {connectError ? (
            <p className="mt-4 text-sm text-danger-400">{friendlyError(connectError)}</p>
          ) : null}

          <div className="mt-8 border-t border-ink-100/10 pt-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-400">Amount ready to release</p>
                <p className="mt-3 font-mono text-3xl tabular-nums text-ink-100">
                  {snapshot ? formatTokenAmount(snapshot.releasableAmount, snapshot.decimals) : '—'}
                  <span className="ml-2 text-sm text-ink-400">{snapshot?.symbol ?? 'USDC'}</span>
                </p>
              </div>
            </div>

            {disabledReason ? (
              <p className="mt-5 border border-ink-100/10 bg-ink-100/[0.03] px-4 py-3 text-sm leading-6 text-ink-300">
                {disabledReason}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRelease}
                disabled={!isConnected || !canRelease || isWriting || isConfirming || phase === 'simulating' || phase === 'wallet'}
                className="inline-flex items-center gap-2 bg-ember-500 px-5 py-3 font-mono text-[11px] tracking-[0.16em] text-base-950 transition hover:bg-ember-400 disabled:cursor-not-allowed disabled:bg-ink-100/10 disabled:text-ink-400"
              >
                {phase === 'simulating'
                  ? 'SIMULATING...'
                  : phase === 'wallet'
                    ? 'CONFIRM IN WALLET...'
                    : isConfirming
                      ? 'CONFIRMING...'
                      : 'RELEASE TOKENS'}
                {!isWriting && !isConfirming && phase !== 'simulating' && phase !== 'wallet' ? (
                  <Icons.ArrowRight className="h-3.5 w-3.5" />
                ) : null}
              </button>
              {(phase === 'confirmed' || phase === 'failed') && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 border border-ink-100/15 px-5 py-3 font-mono text-[11px] tracking-[0.16em] text-ink-200 transition hover:border-ink-100/30"
                >
                  CLEAR STATUS
                </button>
              )}
            </div>

            <div className="mt-6 min-h-[72px]" aria-live="polite">
              {isSuccess && hash ? (
                <div className="border border-moss-400/25 bg-moss-400/[0.07] px-4 py-3 text-sm text-ink-200">
                  <p className="font-medium text-moss-400">Release confirmed.</p>
                  <p className="mt-1 text-ink-300">The contract transfer was confirmed on Sepolia.</p>
                  <a
                    href={EXPLORERS.etherscan.tx(hash)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-2 font-mono text-[11px] text-ink-200 underline decoration-ink-100/20 underline-offset-4"
                  >
                    View transaction <Icons.ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ) : null}
              {localError ? (
                <div className="border border-danger-400/25 bg-danger-400/[0.07] px-4 py-3 text-sm text-ink-200">
                  <p className="font-medium text-danger-400">Release did not go through.</p>
                  <p className="mt-1 text-ink-300">{localError}</p>
                </div>
              ) : null}
              {!localError && !isSuccess && (phase === 'simulating' || phase === 'wallet' || isConfirming) ? (
                <div className="border border-ink-100/10 bg-ink-100/[0.03] px-4 py-3 text-sm text-ink-300">
                  {phase === 'simulating' && 'Simulating the contract call before sending it to your wallet.'}
                  {phase === 'wallet' && !isConfirming && 'Check your wallet to confirm the transaction.'}
                  {isConfirming && hash && (
                    <span>
                      Waiting for confirmation.{' '}
                      <a href={EXPLORERS.etherscan.tx(hash)} target="_blank" rel="noreferrer" className="underline decoration-ink-100/20 underline-offset-4">
                        View on Etherscan
                      </a>
                      .
                    </span>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Condition({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className={`mt-1.5 h-2 w-2 flex-none rounded-full ${ok ? 'bg-moss-400' : 'bg-ink-100/20'}`} aria-hidden="true" />
      <div>
        <div className="flex items-center gap-2">
          <p className="text-sm text-ink-100">{label}</p>
          <span className={`font-mono text-[10px] tracking-[0.14em] ${ok ? 'text-moss-400' : 'text-ink-400'}`}>
            {ok ? 'YES' : 'NO'}
          </span>
        </div>
        <p className="mt-1 text-sm leading-6 text-ink-400">{detail}</p>
      </div>
    </div>
  );
}
