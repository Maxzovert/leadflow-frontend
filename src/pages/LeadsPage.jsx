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
        setMembers(data.data.users);
      } catch {
        /* non-blocking */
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
              label="Assignee"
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

      <Reveal delay={180} y={26}>
        <div className="soft-card overflow-hidden px-2 sm:px-4">
          {loading && (
            <p className="px-4 py-12 text-center text-ink-soft">Loading leads…</p>
          )}
          {!loading && leads.length === 0 && (
            <p className="px-4 py-12 text-center text-ink-soft">No leads match your filters.</p>
          )}
          {!loading &&
            leads.map((lead, index) => (
              <Reveal key={lead.id} delay={Math.min(index * 60, 360)} y={16}>
                <Link
                  to={`/dashboard/leads/${lead.id}`}
                  className="divider-row group block px-3 py-5 last:border-b-0 sm:px-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="label-caps">
                      {String(index + 1 + (meta.page - 1) * filters.limit).padStart(2, '0')} ·{' '}
                      {lead.status.replace('_', ' ')}
                    </p>
                    <StatusBadge status={lead.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-ink transition group-hover:text-sage sm:text-3xl">
                        {lead.name}
                      </h2>
                      <p className="mt-1 text-sm text-ink-soft">{lead.email}</p>
                    </div>
                    <div className="text-right text-sm text-ink-soft">
                      <p className="font-semibold text-ink">{formatCurrency(lead.budget)}</p>
                      <p>
                        {isAdmin
                          ? lead.assigned_to_name || 'Unassigned'
                          : formatDate(lead.created_at)}
                      </p>
                    </div>
                  </div>
                </Link>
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
