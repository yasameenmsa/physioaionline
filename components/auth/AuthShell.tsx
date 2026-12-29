import { Activity, CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function AuthShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('auth.shell');
  const points = t.raw('points') as string[];

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl items-stretch gap-8 lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden rounded-3xl bg-primary p-10 text-primary-foreground shadow-lift lg:flex lg:flex-col lg:justify-between">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -start-20 h-72 w-72 rounded-full bg-black/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="PhysioAI.online">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white">
                <Activity className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Physio<span className="text-white/80">AI</span>
                <span className="font-normal text-white/70">.online</span>
              </span>
            </Link>

            <p className="mt-12 text-xs font-semibold uppercase tracking-widest text-primary-foreground/70">
              {t('eyebrow')}
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight">{t('title')}</h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-primary-foreground/80">
              {t('description')}
            </p>
          </div>

          <ul className="relative mt-10 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-foreground/90" />
                <span className="text-primary-foreground/90">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Form */}
        <div className="flex items-center justify-center">{children}</div>
      </div>
    </div>
  );
}
