import { LEAD_STATUSES } from '../constants';

const STATUS_STYLES = {
  NEW: 'bg-sage-mist text-sage',
  CONTACTED: 'bg-amber-100/80 text-amber-900',
  QUALIFIED: 'bg-sky-100/80 text-sky-900',
  PROPOSAL_SENT: 'bg-indigo-100/70 text-indigo-900',
  WON: 'bg-emerald-100/80 text-emerald-900',
  LOST: 'bg-rose-100/70 text-rose-900',
};

export function StatusBadge({ status }) {
  const label = LEAD_STATUSES.find((s) => s.value === status)?.label || status;
  const color = STATUS_STYLES[status] || 'bg-cream-2 text-ink-soft';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${color}`}>
      {label}
    </span>
  );
}
