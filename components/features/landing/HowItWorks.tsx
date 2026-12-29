import { useTranslations } from 'next-intl';
import { UserPlus, ListChecks, LineChart } from 'lucide-react';

const STEP_ICONS = [UserPlus, ListChecks, LineChart];

export function HowItWorks() {
  const t = useTranslations('landing.how');
  const steps = t.raw('steps') as { title: string; description: string }[];

  return (
    <section className="border-y bg-muted/30 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">{t('eyebrow')}</span>
          <h2 className="section-title mt-4">{t('title')}</h2>
        </div>

        <ol className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div
            className="pointer-events-none absolute inset-x-[16%] top-7 hidden border-t-2 border-dashed border-primary/20 md:block"
            aria-hidden="true"
          />
          {steps.map((step, index) => {
            const Icon = STEP_ICONS[index] || ListChecks;
            return (
              <li key={step.title} className="relative rounded-2xl border bg-card p-6 shadow-soft">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold tracking-tight text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
