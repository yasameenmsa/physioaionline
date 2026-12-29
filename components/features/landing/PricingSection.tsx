import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { Check, Info, Sparkles, BellRing } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { WaitlistForm } from '@/components/forms/WaitlistForm';

interface PricingSectionProps {
  hideHeading?: boolean;
}

export function PricingSection({ hideHeading = false }: PricingSectionProps) {
  const t = useTranslations('landing.pricing');
  const tn = useTranslations('landing.notify');

  const tiers = [
    { key: 'free', highlighted: false, soon: false },
    { key: 'premium', highlighted: true, soon: true },
    { key: 'pro', highlighted: false, soon: true },
  ] as const;

  return (
    <section id="pricing" className="scroll-mt-20 border-y bg-muted/30 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-5xl">
          {!hideHeading && (
            <div className="mx-auto max-w-2xl text-center">
              <span className="section-eyebrow">
                <Sparkles className="h-3.5 w-3.5" />
                {t('eyebrow')}
              </span>
              <h2 className="section-title mt-4">{t('title')}</h2>
              <p className="section-lead">{t('description')}</p>
            </div>
          )}

          <div className={(hideHeading ? 'mt-0' : 'mt-12') + ' grid gap-6 lg:grid-cols-3 lg:items-start'}>
            {tiers.map((tier) => {
              const features = t.raw(`${tier.key}.features`) as string[];
              const name = t(`${tier.key}.name`);
              const description = t(`${tier.key}.description`);
              const price = t(`${tier.key}.price`);
              const period = t(`${tier.key}.period`);
              const cta = t(`${tier.key}.cta`);

              return (
                <div
                  key={tier.key}
                  className={
                    'relative flex h-full flex-col rounded-2xl border bg-card p-6 sm:p-7 ' +
                    (tier.highlighted
                      ? 'border-primary/50 shadow-lift ring-1 ring-primary/30'
                      : 'shadow-soft')
                  }
                >
                  {tier.highlighted && (
                    <span className="absolute -top-3 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground shadow-sm rtl:translate-x-1/2">
                      {t('mostPopular')}
                    </span>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight">{name}</h3>
                    {tier.soon && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                        <BellRing className="h-3 w-3" />
                        {t('comingSoon')}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{description}</p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tracking-tight text-foreground">{price}</span>
                    <span className="text-sm text-muted-foreground">{period}</span>
                  </div>

                  <ul className="mt-6 flex-1 space-y-3">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <span
                          className={
                            'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ' +
                            (tier.highlighted
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-primary/10 text-primary')
                          }
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                        </span>
                        <span className="leading-relaxed text-foreground/90">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    asChild
                    className="mt-7 w-full"
                    variant={tier.highlighted ? 'default' : 'outline'}
                    size="lg"
                  >
                    {tier.soon ? (
                      <a href="#notify">{cta}</a>
                    ) : (
                      <Link href="/register">{cta}</Link>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>

          <p className="mx-auto mt-8 flex max-w-2xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {t('plannedNote')} {t('footer')}
            </span>
          </p>

          <div
            id="notify"
            className="mx-auto mt-12 max-w-2xl scroll-mt-24 rounded-2xl border bg-card p-6 text-center shadow-soft sm:p-8"
          >
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BellRing className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight sm:text-xl">{tn('title')}</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {tn('description')}
            </p>
            <WaitlistForm className="mx-auto mt-6 max-w-md text-start" />
          </div>
        </div>
      </div>
    </section>
  );
}
