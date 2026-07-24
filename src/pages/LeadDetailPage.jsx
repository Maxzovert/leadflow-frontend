import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { leadsApi, usersApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Select, TextArea } from '../components/Input';
import { StatusBadge } from '../components/StatusBadge';
import { LEAD_STATUSES } from '../constants';
import { formatCurrency, formatDate, getErrorMessage } from '../utils/format';
import { Reveal } from '../components/Reveal';

function activityMeta(action = '') {
  const lower = action.toLowerCase();
  if (lower.includes('created')) {
    return { tone: 'bg-sage-mist text-sage', tag: 'Created' };
  }
  if (lower.includes('assigned') || lower.includes('unassigned')) {
    return { tone: 'bg-sky-100 text-sky-800', tag: 'Assignment' };
  }
  if (lower.includes('status')) {
    return { tone: 'bg-amber-100 text-amber-900', tag: 'Status' };
  }
  if (lower.includes('note')) {
    return { tone: 'bg-violet-100 text-violet-900', tag: 'Note' };
  }
  return { tone: 'bg-cream-2 text-ink-soft', tag: 'Update' };
}

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [lead, setLead] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [assignee, setAssignee] = useState('');
  const [activityFilter, setActivityFilter] = useState('ALL');
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingAssign, setSavingAssign] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { note: '' } });

  const loadLead = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await leadsApi.get(id);
      const next = data.data.lead;
      setLead(next);
      setStatus(next.status);
      setAssignee(next.assigned_to || '');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load lead'));
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadLead();
  }, [loadLead]);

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

  const memberOptions = useMemo(
    () => [
      { value: '', label: 'Unassigned' },
      ...members.map((m) => ({
        value: m.id,
        label: `${m.name}${m.email ? ` · ${m.email}` : ''}`,
      })),
    ],
    [members]
  );

  const statusOptions = useMemo(
    () => LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label })),
    []
  );

  const filteredActivity = useMemo(() => {
    const items = lead?.activity || [];
    if (activityFilter === 'ALL') return items;
    return items.filter((item) => {
      const tag = activityMeta(item.action).tag.toUpperCase();
      return tag === activityFilter;
    });
  }, [lead, activityFilter]);

  const onStatusSave = async () => {
    setSavingStatus(true);
    try {
      await leadsApi.updateStatus(id, status);
      toast.success('Status updated');
      await loadLead();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update status'));
    } finally {
      setSavingStatus(false);
    }
  };

  const onAssignSave = async () => {
    setSavingAssign(true);
    try {
      await leadsApi.assign(id, assignee || null);
      toast.success(assignee ? 'Lead assigned' : 'Lead unassigned');
      await loadLead();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not assign lead'));
    } finally {
      setSavingAssign(false);
    }
  };

  const onAddNote = async (values) => {
    try {
      await leadsApi.addNote(id, values.note.trim());
      reset();
      toast.success('Note added');
      await loadLead();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not add note'));
    }
  };

  const onDelete = async () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    setDeleting(true);
    try {
      await leadsApi.remove(id);
      toast.success('Lead deleted');
      navigate('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete lead'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading || !lead) {
    return <p className="text-ink-soft">Loading lead…</p>;
  }

  return (
    <div className="space-y-8">
      <Reveal y={18}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link to="/dashboard" className="text-sm font-semibold text-ink-soft hover:text-ink">
              ← Back to leads
            </Link>
            <p className="label-caps mt-4">Lead detail</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {lead.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={lead.status} />
              <span className="text-sm text-ink-soft">Created {formatDate(lead.created_at)}</span>
            </div>
          </div>
          {isAdmin && (
            <Button variant="danger" loading={deleting} onClick={onDelete}>
              Delete lead
            </Button>
          )}
        </div>
      </Reveal>

      <Reveal delay={100} y={24}>
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="soft-card space-y-6 overflow-visible p-6 lg:col-span-2 sm:p-8">
            <p className="label-caps">Details</p>
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="label-caps">Email</dt>
                <dd className="mt-1 text-lg font-semibold">{lead.email}</dd>
              </div>
              <div>
                <dt className="label-caps">Phone</dt>
                <dd className="mt-1 text-lg font-semibold">{lead.phone}</dd>
              </div>
              <div>
                <dt className="label-caps">Budget</dt>
                <dd className="mt-1 text-lg font-semibold">{formatCurrency(lead.budget)}</dd>
              </div>
              <div>
                <dt className="label-caps">Assigned to</dt>
                <dd className="mt-1 text-lg font-semibold">
                  {lead.assigned_to_name || 'Unassigned'}
                </dd>
              </div>
            </dl>
            <div className="border-t border-line pt-6">
              <p className="label-caps">Message</p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink-soft">
                {lead.message}
              </p>
            </div>
          </section>

          <section className="soft-card relative z-20 space-y-6 overflow-visible p-6 sm:p-8">
            <div className="space-y-3">
              <p className="label-caps">Update status</p>
              <Select
                value={status}
                options={statusOptions}
                onChange={(e) => setStatus(e.target.value)}
              />
              <Button className="w-full" loading={savingStatus} onClick={onStatusSave}>
                Save status
              </Button>
            </div>

            {isAdmin && (
              <div className="space-y-3 border-t border-line pt-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="label-caps">Assign lead</p>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                    {members.length} member{members.length === 1 ? '' : 's'}
                  </span>
                </div>
                <Select
                  value={assignee}
                  options={memberOptions}
                  placeholder="Choose a member"
                  onChange={(e) => setAssignee(e.target.value)}
                />
                {members.length === 0 && (
                  <p className="text-xs text-ink-soft">
                    No members available.{' '}
                    <Link to="/dashboard/users" className="font-semibold text-sage hover:underline">
                      Create a member
                    </Link>
                  </p>
                )}
                <Button
                  variant="secondary"
                  className="w-full"
                  loading={savingAssign}
                  onClick={onAssignSave}
                >
                  Save assignment
                </Button>
              </div>
            )}
          </section>
        </div>
      </Reveal>

      <Reveal delay={180} y={28}>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="soft-card p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">Notes</h2>
            <form onSubmit={handleSubmit(onAddNote)} className="mt-5 space-y-3">
              <TextArea
                label="Add a note"
                placeholder="Call summary, next steps…"
                error={errors.note?.message}
                {...register('note', {
                  required: 'Note cannot be empty',
                  minLength: { value: 1, message: 'Note cannot be empty' },
                })}
              />
              <Button type="submit" variant="soft">
                Add note →
              </Button>
            </form>
            <ul className="mt-6 space-y-3">
              {(lead.notes || []).length === 0 && (
                <li className="rounded-[1.25rem] border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
                  No notes yet. Add the first update above.
                </li>
              )}
              {(lead.notes || []).map((note) => (
                <li
                  key={note.id}
                  className="rounded-[1.25rem] border border-line/80 bg-[#fbfaf7] px-4 py-3"
                >
                  <p className="text-sm text-ink">{note.note}</p>
                  <p className="mt-2 text-xs text-ink-soft">
                    {note.user_name} · {formatDate(note.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="soft-card overflow-visible p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Activity <span className="font-serif italic font-normal text-sage">timeline</span>
                </h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {(lead.activity || []).length} event
                  {(lead.activity || []).length === 1 ? '' : 's'} logged
                </p>
              </div>
              <div className="w-full sm:w-44">
                <Select
                  label="Filter"
                  value={activityFilter}
                  options={[
                    { value: 'ALL', label: 'All events' },
                    { value: 'CREATED', label: 'Created' },
                    { value: 'ASSIGNMENT', label: 'Assignment' },
                    { value: 'STATUS', label: 'Status' },
                    { value: 'NOTE', label: 'Notes' },
                  ]}
                  onChange={(e) => setActivityFilter(e.target.value)}
                />
              </div>
            </div>

            <ol className="mt-6 space-y-3">
              {filteredActivity.length === 0 && (
                <li className="rounded-[1.25rem] border border-dashed border-line px-4 py-10 text-center text-sm text-ink-soft">
                  {activityFilter === 'ALL'
                    ? 'No activity yet.'
                    : 'No events match this filter.'}
                </li>
              )}
              {filteredActivity.map((item, index) => {
                const meta = activityMeta(item.action);
                return (
                  <li
                    key={item.id}
                    className="relative flex gap-3 rounded-[1.25rem] border border-line/80 bg-[#fbfaf7] px-4 py-3.5"
                  >
                    <div className="flex flex-col items-center pt-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-sage" />
                      {index < filteredActivity.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-line" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${meta.tone}`}
                        >
                          {meta.tag}
                        </span>
                        <span className="text-xs text-ink-soft">
                          {formatDate(item.created_at)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-ink">{item.action}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        by {item.user_name || 'System'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </Reveal>
    </div>
  );
}
