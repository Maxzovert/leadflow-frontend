import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { leadsApi } from '../api';
import { PublicHeader } from '../components/Header';
import { Footer } from '../components/Footer';
import { Input, TextArea } from '../components/Input';
import { Reveal } from '../components/Reveal';
import { getErrorMessage } from '../utils/format';

const SERVICES = [
  {
    code: '01',
    tag: 'STRATEGY',
    title: 'Discovery call',
    meta: 'We learn your goals and constraints',
  },
  {
    code: '02',
    tag: 'PLAN',
    title: 'Custom proposal',
    meta: 'Scope, timeline, and investment',
  },
  {
    code: '03',
    tag: 'BUILD',
    title: 'Hands-on delivery',
    meta: 'Design, product, and growth work',
  },
  {
    code: '04',
    tag: 'GROW',
    title: 'Ongoing partnership',
    meta: 'Support after launch when you need it',
  },
];

export default function LandingPage() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [hovered, setHovered] = useState(1);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', phone: '', budget: '', message: '' },
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await leadsApi.create({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        budget: values.budget === '' ? null : Number(values.budget),
        message: values.message.trim(),
      });
      setSubmitted(true);
      reset();
      toast.success('Thanks! Our team will reach out shortly.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not submit your request'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <p
        className="vertical-mark anim-fade-in fixed left-3 top-1/2 z-0 hidden text-[4.5rem] leading-none lg:block xl:left-5 xl:text-[6rem]"
        aria-hidden="true"
      >
        FLOW
      </p>

      <PublicHeader />

      {/* Hero — for prospects */}
      <section className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-32 lg:pl-16">
        <div className="grid items-start gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Reveal delay={0} y={16}>
              <p className="label-caps">§ 01 — Start a conversation</p>
            </Reveal>
            <Reveal delay={80} y={22}>
              <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Tell us what you want to{' '}
                <span className="font-serif italic font-normal text-sage">build</span>.
              </h1>
            </Reveal>
            <Reveal delay={160} y={18}>
              <p className="mt-5 max-w-md text-base leading-relaxed text-ink-soft">
                Share a few details about your project. A specialist will review your request and
                follow up with clear next steps — no spam, no pressure.
              </p>
            </Reveal>
            <Reveal delay={240} y={14}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#capture"
                  className="inline-flex items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-sm font-semibold text-white hover:-translate-y-0.5 hover:bg-sage-mid"
                >
                  Request a consultation →
                </a>
                <a href="#how" className="text-sm font-semibold text-ink-soft hover:text-ink">
                  See how it works →
                </a>
              </div>
            </Reveal>
          </div>

          <div className="relative">
            <div
              className={`pointer-events-none absolute -right-2 top-6 h-44 w-44 rounded-full bg-sage-soft/50 blur-[1px] transition-all duration-700 sm:h-56 sm:w-56 anim-pulse-soft ${
                hovered !== null ? 'opacity-100' : 'opacity-35'
              }`}
            />
            <ul className="relative">
              {SERVICES.map((item, index) => (
                <Reveal
                  key={item.code}
                  as="li"
                  delay={120 + index * 90}
                  y={20}
                  className="list-none"
                >
                  <div
                    className="divider-row group cursor-default py-5 first:pt-0"
                    onMouseEnter={() => setHovered(index)}
                  >
                    <p className="label-caps">
                      {item.code} · {item.tag}
                    </p>
                    <div className="mt-2 flex items-end justify-between gap-4">
                      <h2 className="text-2xl font-bold tracking-tight text-ink transition duration-300 group-hover:translate-x-1 sm:text-3xl">
                        {item.title}
                      </h2>
                      <p className="hidden max-w-[10rem] text-right text-[11px] leading-snug text-ink-soft opacity-0 transition duration-300 group-hover:opacity-100 sm:block">
                        {item.meta}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works — visitor journey */}
      <section id="how" className="relative z-10 mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:pl-16">
        <Reveal y={18}>
          <p className="label-caps">What happens next</p>
        </Reveal>
        <Reveal delay={100} y={24}>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            From your first note to a{' '}
            <span className="font-serif italic font-normal text-sage">clear proposal</span>.
          </h2>
        </Reveal>

        <Reveal delay={180} y={32} className="mt-10">
          <div className="soft-card overflow-hidden">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-64 bg-sage-mist/60 p-8 sm:p-10">
                <div className="anim-float absolute inset-8 rounded-[1.5rem] bg-gradient-to-br from-sage/15 to-sage-soft/35" />
                <div className="relative space-y-4 pt-8">
                  <span className="inline-flex rounded-full bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">
                    Simple process
                  </span>
                  <p className="max-w-xs text-3xl font-extrabold tracking-tight text-ink">
                    You submit.
                    <br />
                    We review.
                    <br />
                    We reply.
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-8 p-8 sm:p-10">
                <div>
                  <p className="label-caps">Why reach out</p>
                  <p className="mt-3 leading-relaxed text-ink-soft">
                    Whether you need a new website, a product build, or growth support — one form is
                    enough. We read every request and respond with practical next steps.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-6 border-t border-line pt-6">
                  <div>
                    <p className="label-caps">Response</p>
                    <p className="mt-1 text-3xl font-extrabold">24h</p>
                  </div>
                  <div>
                    <p className="label-caps">Commitment</p>
                    <p className="mt-1 text-3xl font-extrabold">Free</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Lead capture — primary purpose of this page */}
      <section
        id="capture"
        className="relative z-10 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-20 lg:pl-16"
      >
        <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal y={24}>
            <p className="label-caps">Get in touch</p>
            <h2 className="mt-4 text-[2.75rem] font-extrabold uppercase leading-[0.92] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              Ready when
              <br />
              you are.
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ink-soft">
              Fill in the form with your name, contact details, budget, and a short note about your
              project. We&apos;ll take it from there.
            </p>
            {submitted && (
              <div className="mt-6 rounded-2xl border border-sage/20 bg-sage-mist px-4 py-3 text-sm text-sage">
                Your request was received. We will contact you soon.
              </div>
            )}
          </Reveal>

          <Reveal delay={140} y={30}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-[2rem] border border-[#e8e4da] bg-white p-6 shadow-[0_24px_60px_-40px_rgba(20,20,20,0.35)] sm:p-8 md:p-10"
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Name"
                  placeholder="Alex Morgan"
                  error={errors.name?.message}
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  })}
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="alex@company.com"
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email',
                    },
                  })}
                />
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Input
                  label="Phone"
                  type="tel"
                  placeholder="+1 555 010 2030"
                  error={errors.phone?.message}
                  {...register('phone', {
                    required: 'Phone is required',
                    minLength: { value: 7, message: 'Enter a valid phone number' },
                  })}
                />
                <Input
                  label="Budget (USD)"
                  type="number"
                  min="0"
                  step="100"
                  placeholder="10000"
                  error={errors.budget?.message}
                  {...register('budget', {
                    validate: (v) =>
                      v === '' || Number(v) >= 0 || 'Budget must be a positive number',
                  })}
                />
              </div>

              <div className="mt-5">
                <TextArea
                  label="About your project"
                  placeholder="What are you looking to achieve?"
                  error={errors.message?.message}
                  {...register('message', {
                    required: 'Message is required',
                    minLength: { value: 5, message: 'Please add a bit more detail' },
                  })}
                />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-sage px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-16px_rgba(45,74,62,0.7)] transition hover:-translate-y-0.5 hover:bg-sage-mid disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                  ) : null}
                  {submitting ? 'Sending…' : 'Submit request'}
                  {!submitting && <span aria-hidden>→</span>}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      <div className="relative z-10">
        <Footer variant="public" />
      </div>
    </div>
  );
}
