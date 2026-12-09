import { useState } from 'react';
import { Icons } from './Icons';

type CopyButtonProps = {
  value: string;
  label: string;
};

export function CopyButton({ value, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 rounded-full border border-ink-100/15 px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-ink-200 transition hover:border-ember-400/50 hover:text-ink-100"
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
    >
      {copied ? <Icons.Check className="h-3.5 w-3.5 text-moss-400" /> : <Icons.Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}
