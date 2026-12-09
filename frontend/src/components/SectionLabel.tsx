type SectionLabelProps = {
  index: string;
  label: string;
};

export function SectionLabel({ index, label }: SectionLabelProps) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="font-mono text-[11px] tracking-[0.24em] text-ember-400">{index}</span>
      <span className="h-px w-8 bg-ink-100/15" aria-hidden="true" />
      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-300">{label}</span>
    </div>
  );
}
