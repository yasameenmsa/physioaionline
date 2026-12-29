import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileCheck2,
  GraduationCap,
  Languages,
  Lightbulb,
} from 'lucide-react';

const FEATURES = [
  { key: 'exam', icon: FileCheck2 },
  { key: 'explanations', icon: Lightbulb },
  { key: 'analytics', icon: BarChart3 },
  { key: 'bilingual', icon: Languages },
] as const;

export function FeaturesSection() {
  const t = useTranslations('landing.features');

  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">{t('eyebrow')}</span>
          <h2 className="section-title mt-4">{t('title')}</h2>
          <p className="section-lead">{t('description')}</p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ key, icon: Icon }) => (
            <div
              key={key}
              className="group rounded-2xl border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lift"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold tracking-tight text-foreground">
                {t(`items.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`items.${key}.description`)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">{t('moreTitle')}</h2>
            <p className="section-lead">{t('moreDescription')}</p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <Link
              href="/courses"
              className="group relative overflow-hidden rounded-2xl border bg-card p-7 shadow-soft transition-all hover:border-primary/30 hover:shadow-lift"
            >
              <div
                className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl"
                aria-hidden="true"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <GraduationCap className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{t('courses.title')}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t('courses.description')}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                {t('courses.cta')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/articles"
              className="group relative overflow-hidden rounded-2xl border bg-card p-7 shadow-soft transition-all hover:border-primary/30 hover:shadow-lift"
            >
              <div
                className="pointer-events-none absolute -end-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl"
                aria-hidden="true"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{t('knowledge.title')}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t('knowledge.description')}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                {t('knowledge.cta')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
