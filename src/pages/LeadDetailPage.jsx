import { useCallback, useEffect, useState } from 'react';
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

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [lead, setLead] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [assignee, setAssignee] = useState('');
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
        setMembers(data.data.users);
      } catch {
        /* ignore */
      }
    })();
  }, [isAdmin]);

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
      toast.success('Assignment updated');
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
          <section className="soft-card space-y-6 p-6 lg:col-span-2 sm:p-8">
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

          <section className="soft-card space-y-6 p-6 sm:p-8">
            <div className="space-y-3">
              <p className="label-caps">Update status</p>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
              <Button className="w-full" loading={savingStatus} onClick={onStatusSave}>
                Save status
              </Button>
            </div>

            {isAdmin && (
              <div className="space-y-3 border-t border-line pt-6">
                <p className="label-caps">Assign lead</p>
                <Select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Select>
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
            <ul className="mt-6">
              {(lead.notes || []).length === 0 && (
                <li className="text-sm text-ink-soft">No notes yet.</li>
              )}
              {(lead.notes || []).map((note) => (
                <li key={note.id} className="divider-row py-4 first:pt-0">
                  <p className="text-sm text-ink">{note.note}</p>
                  <p className="mt-1 text-xs text-ink-soft">
                    {note.user_name} · {formatDate(note.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="soft-card p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Activity <span className="font-serif italic font-normal text-sage">timeline</span>
            </h2>
            <ol className="relative mt-6 space-y-0 border-l border-line pl-5">
              {(lead.activity || []).length === 0 && (
                <li className="text-sm text-ink-soft">No activity yet.</li>
              )}
              {(lead.activity || []).map((item) => (
                <li key={item.id} className="relative pb-6 last:pb-0">
                  <span className="absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full bg-sage" />
                  <p className="text-sm font-semibold text-ink">{item.action}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {item.user_name || 'System'} · {formatDate(item.created_at)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </Reveal>
    </div>
  );
}
