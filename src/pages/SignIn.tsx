import type { FormEvent } from 'react';
import { useRole } from '@/auth/RoleContext';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { strings } from '@/strings';

export default function SignIn() {
  const { signIn } = useRole();

  function submit(e: FormEvent) {
    e.preventDefault();
    signIn();
  }

  return (
    <div className="bg-bg text-text grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-8 py-12 sm:px-16">
        <div className="mx-auto w-full max-w-sm">
          <img src="/logo-horizontal.png" alt={strings.brand.name} className="mb-10 h-11 w-auto dark:hidden" />
          <img
            src="/logo-horizontal-white.png"
            alt={strings.brand.name}
            className="mb-10 hidden h-11 w-auto dark:block"
          />

          <h1 className="font-heading text-3xl font-semibold">{strings.signIn.title}</h1>
          <p className="text-soft mt-1.5 text-sm">{strings.signIn.subtitle}</p>

          <form onSubmit={submit} className="mt-8 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{strings.signIn.email}</span>
              <input
                type="email"
                defaultValue="danidu@veyra.lk"
                className="bg-surface border-card-line focus:border-accent rounded-panel border px-4 py-2.5 text-sm outline-none transition-colors duration-200"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{strings.signIn.password}</span>
              <input
                type="password"
                defaultValue="prototype"
                className="bg-surface border-card-line focus:border-accent rounded-panel border px-4 py-2.5 text-sm outline-none transition-colors duration-200"
              />
            </label>
            <Button type="submit" withArrow className="mt-2 w-full">
              {strings.signIn.submit}
            </Button>
            <p className="text-soft text-center text-xs">{strings.signIn.demoNote}</p>
          </form>
        </div>
      </div>

      <div className="relative hidden flex-col justify-between bg-brand-dark p-12 lg:flex">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <div className="max-w-md">
          <p className="text-brand-green mb-4 text-xs font-semibold tracking-[0.08em] uppercase">
            {strings.brand.tagline}
          </p>
          <h2 className="font-heading text-4xl leading-tight font-semibold text-parchment">
            {strings.signIn.panelHeading}
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-brand-mute">{strings.signIn.panelBody}</p>
        </div>
        <p className="text-xs text-brand-mute">{strings.brand.org}</p>
      </div>
    </div>
  );
}
