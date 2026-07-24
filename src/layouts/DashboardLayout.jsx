import { Outlet } from 'react-router-dom';
import { DashboardHeader } from '../components/Header';
import { Footer } from '../components/Footer';

export function DashboardLayout() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <p
        className="vertical-mark anim-fade-in fixed left-3 top-1/2 z-0 hidden text-[4rem] leading-none lg:block xl:left-5 xl:text-[5.5rem]"
        aria-hidden="true"
      >
        FLOW
      </p>
      <div className="relative z-10 flex min-h-screen flex-col">
        <DashboardHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:pl-16">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
