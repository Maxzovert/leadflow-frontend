import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

export function Footer({ variant = 'app' }) {
  const isPublic = variant === 'public';

  return (
    <footer className="mt-auto px-4 pb-8 pt-4 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-[1fr_1.35fr_1fr]">
        <Reveal delay={0} y={20}>
          <div className="h-full rounded-[1.75rem] border border-line/70 bg-white px-5 py-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_50px_-36px_rgba(45,74,62,0.28)]">
            <p className="label-caps">Built for</p>
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block text-lg font-bold text-ink hover:text-sage"
            >
              Digital Heroes Training Task
            </a>
          </div>
        </Reveal>

        <Reveal delay={100} y={20}>
          {isPublic ? (
            <a
              href="#capture"
              className="flex h-full items-center justify-between gap-4 rounded-[1.75rem] bg-sage px-6 py-6 text-white transition duration-300 hover:-translate-y-1 hover:bg-sage-mid"
            >
              <p className="text-lg font-semibold leading-snug text-white">
                Let&apos;s{' '}
                <span className="font-serif italic font-normal text-white">talk</span> about your
                project
              </p>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-lg font-semibold text-sage">
                →
              </span>
            </a>
          ) : (
            <Link
              to="/dashboard"
              className="flex h-full items-center justify-between gap-4 rounded-[1.75rem] bg-sage px-6 py-6 text-white transition duration-300 hover:-translate-y-1 hover:bg-sage-mid"
            >
              <p className="text-lg font-semibold leading-snug text-white">
                Back to your{' '}
                <span className="font-serif italic font-normal text-white">pipeline</span>
              </p>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-lg font-semibold text-sage">
                →
              </span>
            </Link>
          )}
        </Reveal>

        <Reveal delay={180} y={20}>
          <div className="h-full rounded-[1.75rem] border border-line/70 bg-white px-5 py-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_50px_-36px_rgba(45,74,62,0.28)]">
            {isPublic ? (
              <>
                <p className="label-caps">LeadFlow</p>
                <p className="mt-2 text-sm text-ink-soft">
                  A simple way to start a project conversation with our team.
                </p>
                <Link
                  to="/login"
                  className="mt-3 inline-block text-xs font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
                >
                  Team login
                </Link>
              </>
            ) : (
              <>
                <p className="label-caps">Workspace</p>
                <p className="mt-2 text-sm text-ink-soft">
                  Manage leads, notes, and status updates for your sales team.
                </p>
              </>
            )}
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
