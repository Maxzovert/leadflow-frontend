import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { leadsApi, usersApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import { StatusBadge } from '../components/StatusBadge';
import { LEAD_STATUSES } from '../constants';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/format';
import { Reveal } from '../components/Reveal';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  assignedTo: '',
  sort: 'newest',
  page: 1,
  limit: 10,
};

export default function LeadsPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [leads, setLeads] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
        sort: filters.sort,
      };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (isAdmin && filters.assignedTo) params.assignedTo = filters.assignedTo;

      const { data } = await leadsApi.list(params);
      setLeads(data.data.leads);
      setMeta(data.meta);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load leads'));
    } finally {
      setLoading(false);
    }
  }, [filters, isAdmin]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const { data } = await usersApi.list({ role: 'MEMBER' });
        setMembers(data.data.users || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to load members'));
      }
    })();
  }, [isAdmin]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const applySearch = (event) => {
    event?.preventDefault?.();
    updateFilter('search', searchInput.trim());
  };

  const handleAssign = async (leadId, memberId) => {
    const assignedTo = memberId || null;
    setAssigningId(leadId);
    try {
      const { data } = await leadsApi.assign(leadId, assignedTo);
      const updated = data.data.lead;
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                ...updated,
                assigned_to: updated.assigned_to,
                assigned_to_name: updated.assigned_to_name,
                assigned_to_email: updated.assigned_to_email,
              }
            : lead
        )
      );
      toast.success(
        assignedTo
          ? `Assigned to ${updated.assigned_to_name || 'member'}`
          : 'Lead unassigned'
      );
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not assign lead'));
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Reveal y={18}>
          <p className="label-caps">Pipeline</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Your{' '}
            <span className="font-serif italic font-normal text-sage">leads</span>
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            {isAdmin ? 'All inbound and assigned leads' : 'Leads assigned to you'}
          </p>
        </Reveal>
        <Reveal delay={80} y={14}>
          <div className="text-right">
            <p className="label-caps">Total</p>
            <p className="text-3xl font-extrabold text-ink">{meta.total || 0}</p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={120} y={22}>
        <form
          onSubmit={applySearch}
          className="soft-card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <Input
            label="Search"
            placeholder="Name, email, phone…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
          >
            <option value="">All statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
          {isAdmin && (
            <Select
              label="Filter by assignee"
              value={filters.assignedTo}
              onChange={(e) => updateFilter('assignedTo', e.target.value)}
            >
              <option value="">Anyone</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          )}
          <Select
            label="Sort"
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </Select>
          <div className="flex items-end gap-2">
            <Button type="submit" className="w-full">
              Search
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => {
                setSearchInput('');
                setFilters(DEFAULT_FILTERS);
              }}
            >
              Reset
            </Button>
          </div>
        </form>
      </Reveal>

      {isAdmin && members.length === 0 && !loading && (
        <div className="rounded-[1.35rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          No members yet. Create a member under{' '}
          <Link to="/dashboard/users" className="font-semibold underline">
            Users
          </Link>{' '}
          to assign leads.
        </div>
      )}

      <Reveal delay={180} y={26}>
        <div className="soft-card overflow-visible px-2 sm:px-4">
          {loading && (
            <p className="px-4 py-12 text-center text-ink-soft">Loading leads…</p>
          )}
          {!loading && leads.length === 0 && (
            <p className="px-4 py-12 text-center text-ink-soft">No leads match your filters.</p>
          )}
          {!loading &&
            leads.map((lead, index) => (
              <Reveal key={lead.id} delay={Math.min(index * 40, 240)} y={10}>
                <div className="divider-row relative z-0 px-3 py-3 last:border-b-0 sm:px-4">
                  <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="label-caps !tracking-[0.14em]">
                          {String(index + 1 + (meta.page - 1) * filters.limit).padStart(2, '0')} ·{' '}
                          {lead.status.replace('_', ' ')}
                        </p>
                        <StatusBadge status={lead.status} />
                      </div>
                      <Link
                        to={`/dashboard/leads/${lead.id}`}
                        className="mt-1 block truncate text-lg font-bold tracking-tight text-ink transition hover:text-sage"
                      >
                        {lead.name}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-ink-soft">
                        {lead.email}
                        <span className="mx-1.5 text-line">·</span>
                        <span className="font-semibold text-ink">
                          {formatCurrency(lead.budget)}
                        </span>
                      </p>
                    </div>

                    <div className="relative z-10 flex w-full shrink-0 items-center gap-3 sm:w-auto sm:max-w-xs">
                      {isAdmin ? (
                        <div className="min-w-0 flex-1 sm:w-52">
                          <Select
                            size="sm"
                            value={lead.assigned_to || ''}
                            disabled={assigningId === lead.id}
                            options={[
                              { value: '', label: 'Unassigned' },
                              ...members.map((m) => ({
                                value: m.id,
                                label: m.name,
                              })),
                            ]}
                            onChange={(e) => handleAssign(lead.id, e.target.value)}
                          />
                          {assigningId === lead.id && (
                            <p className="mt-1 text-[11px] text-ink-soft">Saving…</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-ink-soft">{formatDate(lead.created_at)}</p>
                      )}
                      <Link
                        to={`/dashboard/leads/${lead.id}`}
                        className="shrink-0 text-xs font-semibold text-sage hover:underline"
                      >
                        Open →
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
        </div>
      </Reveal>

      <Reveal delay={220} y={12}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-soft">
            Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={meta.page <= 1}
              onClick={() => updateFilter('page', meta.page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={meta.page >= meta.totalPages}
              onClick={() => updateFilter('page', meta.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
