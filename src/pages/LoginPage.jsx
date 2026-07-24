import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input, PasswordInput } from '../components/Input';
import { Reveal } from '../components/Reveal';
import { getErrorMessage } from '../utils/format';

const HIGHLIGHTS = [
  {
    role: 'Admin',
    points: 'View every lead · Assign members · Manage users',
  },
  {
    role: 'Member',
    points: 'Work assigned leads · Update status · Add notes',
  },
];

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const fillDemo = (email, password) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await login(values.email.trim(), values.password);
      toast.success('Welcome back');
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <p
        className="vertical-mark anim-fade-in fixed left-3 top-1/2 z-0 hidden text-[4.5rem] leading-none lg:block xl:left-5 xl:text-[6rem]"
        aria-hidden="true"
      >
        FLOW
      </p>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2 lg:pl-10">
        {/* Left visual panel */}
        <aside className="flex flex-col justify-between px-4 py-8 sm:px-6 lg:py-10">
          <Reveal y={12}>
            <Link to="/" className="inline-flex text-sm font-extrabold tracking-tight text-ink">
              Lead<span className="text-sage">Flow</span>
            </Link>
          </Reveal>

          <div className="my-10 lg:my-0">
            <Reveal delay={60} y={18}>
              <p className="label-caps">Team workspace</p>
              <h1 className="mt-3 max-w-md text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                Sign in to run your{' '}
                <span className="font-serif italic font-normal text-sage">pipeline</span>
              </h1>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ink-soft">
                Admins manage the full book of leads. Members stay focused on what&apos;s assigned
                to them — with notes and status history in one place.
              </p>
            </Reveal>

            <div className="mt-8 space-y-3">
              {HIGHLIGHTS.map((item, index) => (
                <Reveal key={item.role} delay={120 + index * 80} y={16}>
                  <div className="rounded-[1.35rem] border border-line/80 bg-white/80 px-5 py-4 transition hover:-translate-y-0.5">
                    <p className="text-sm font-bold text-ink">{item.role}</p>
                    <p className="mt-1 text-sm text-ink-soft">{item.points}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={280} y={14} className="mt-8">
              <div className="relative overflow-hidden rounded-[1.75rem] bg-sage-mist/70 p-6 sm:p-8">
                <div className="anim-float absolute -right-6 -top-6 h-28 w-28 rounded-full bg-sage-soft/50" />
                <p className="relative label-caps text-sage">Secure by default</p>
                <p className="relative mt-2 max-w-xs text-sm leading-relaxed text-ink">
                  JWT sessions live in HTTP-only cookies. Nothing sensitive is stored in
                  localStorage.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={320} y={10} className="hidden lg:block">
            <p className="text-xs text-ink-soft">
              Built for{' '}
              <a
                href="https://digitalheroesco.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-ink hover:text-sage"
              >
                Digital Heroes Training Task
              </a>
            </p>
          </Reveal>
        </aside>

        {/* Right form panel */}
        <section className="flex items-center px-4 pb-10 sm:px-6 lg:py-10">
          <Reveal delay={100} y={22} className="w-full">
            <div className="rounded-[2rem] border border-[#e8e4da] bg-white p-6 shadow-[0_28px_60px_-40px_rgba(20,20,20,0.4)] sm:p-8 md:p-10">
              <p className="label-caps">Welcome back</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Enter your credentials
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                Use your team email to open the dashboard.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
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
                  autoComplete="current-password"
                  error={errors.password?.message}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password is too short' },
                  })}
                />
                <Button type="submit" className="w-full" loading={submitting}>
                  Sign in →
                </Button>
              </form>

              <div className="mt-7 border-t border-line pt-6">
                <p className="label-caps">Quick demo access</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => fillDemo('admin@demo.com', 'Admin@123')}
                    className="rounded-[1.25rem] border border-line bg-[#fbfaf7] px-4 py-3 text-left transition hover:border-sage/30 hover:bg-sage-mist/40"
                  >
                    <p className="text-sm font-bold text-ink">Admin</p>
                    <p className="mt-0.5 text-xs text-ink-soft">admin@demo.com</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('member@demo.com', 'Member@123')}
                    className="rounded-[1.25rem] border border-line bg-[#fbfaf7] px-4 py-3 text-left transition hover:border-sage/30 hover:bg-sage-mist/40"
                  >
                    <p className="text-sm font-bold text-ink">Member</p>
                    <p className="mt-0.5 text-xs text-ink-soft">member@demo.com</p>
                  </button>
                </div>
                <p className="mt-3 text-xs text-ink-soft">
                  Click a card to autofill · password ends with @123
                </p>
              </div>

              <p className="mt-6 text-center text-sm text-ink-soft">
                Looking for a consultation?{' '}
                <Link to="/#capture" className="font-semibold text-sage hover:underline">
                  Submit a request
                </Link>
              </p>
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
