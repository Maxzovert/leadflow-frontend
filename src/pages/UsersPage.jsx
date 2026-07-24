import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { usersApi } from '../api';
import { Button } from '../components/Button';
import { Input, Select, PasswordInput } from '../components/Input';
import { formatDate, getErrorMessage } from '../utils/format';
import { Reveal } from '../components/Reveal';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'MEMBER',
    },
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersApi.list();
      setUsers(data.data.users);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const onCreate = async (values) => {
    setSubmitting(true);
    try {
      await usersApi.create({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });
      reset({ name: '', email: '', password: '', role: 'MEMBER' });
      toast.success('User created');
      await loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not create user'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <Reveal y={18}>
        <p className="label-caps">Administration</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Team <span className="font-serif italic font-normal text-sage">users</span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Create members and manage access. Admin only.
        </p>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-5">
        <Reveal delay={100} y={24} className="lg:col-span-2">
          <form
            onSubmit={handleSubmit(onCreate)}
            className="soft-card space-y-4 p-6 sm:p-8"
            noValidate
          >
            <p className="label-caps">Create user</p>
            <Input
              label="Name"
              error={errors.name?.message}
              {...register('name', {
                required: 'Name is required',
                minLength: { value: 2, message: 'Name is too short' },
              })}
            />
            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email',
                },
              })}
            />
            <PasswordInput
              label="Password"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
              })}
            />
            <Select
              label="Role"
              error={errors.role?.message}
              {...register('role', { required: 'Role is required' })}
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </Select>
            <Button type="submit" className="w-full" loading={submitting}>
              Create user →
            </Button>
          </form>
        </Reveal>

        <Reveal delay={160} y={24} className="lg:col-span-3">
          <div className="soft-card overflow-hidden">
            {loading && <p className="px-6 py-10 text-center text-ink-soft">Loading…</p>}
            {!loading &&
              users.map((user, index) => (
                <div
                  key={user.id}
                  className="divider-row px-5 py-5 last:border-b-0 sm:px-6"
                  style={{ transitionDelay: `${index * 40}ms` }}
                >
                  <p className="label-caps">
                    {String(index + 1).padStart(2, '0')} · {user.role}
                  </p>
                  <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight">{user.name}</h2>
                      <p className="text-sm text-ink-soft">{user.email}</p>
                    </div>
                    <p className="text-sm text-ink-soft">{formatDate(user.created_at)}</p>
                  </div>
                </div>
              ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
