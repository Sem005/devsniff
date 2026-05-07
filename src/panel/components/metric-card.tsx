interface MetricCardProps {
  helper: string;
  label: string;
  value: string;
}

export function MetricCard({ helper, label, value }: MetricCardProps) {
  return (
    <article className="glass-panel rounded-[24px] p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
        {label}
      </p>
      <p className="mt-4 text-4xl font-semibold text-[var(--ink-strong)]">{value}</p>
      <p className="mt-2 text-sm text-[var(--ink-soft)]">{helper}</p>
    </article>
  );
}
