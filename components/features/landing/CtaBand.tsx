import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { ArrowRight, BookOpen } from 'lucide-react';

export function CtaBand() {
  const t = useTranslations('landing.cta');

  return (
    <section className="pb-20 sm:pb-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground shadow-lift sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -start-16 h-64 w-64 rounded-full bg-black/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('title')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/85 sm:text-lg">
              {t('description')}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="w-full bg-background text-foreground shadow-sm hover:bg-background/90 sm:w-auto"
              >
                <Link href="/register">
                  {t('start')}
                  <ArrowRight className="ms-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto"
              >
                <Link href="/sample-questions">
                  <BookOpen className="me-2 h-4 w-4" />
                  {t('samples')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
