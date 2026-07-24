export const LEAD_STATUSES = [
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'QUALIFIED', label: 'Qualified' },
  { value: 'PROPOSAL_SENT', label: 'Proposal Sent' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
];

export const STATUS_COLORS = {
  NEW: 'bg-sky-100 text-sky-800',
  CONTACTED: 'bg-amber-100 text-amber-800',
  QUALIFIED: 'bg-violet-100 text-violet-800',
  PROPOSAL_SENT: 'bg-indigo-100 text-indigo-800',
  WON: 'bg-emerald-100 text-emerald-800',
  LOST: 'bg-rose-100 text-rose-800',
};

export const ROLES = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
};
