import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  ClipboardList,
} from 'lucide-react';
import { useTranslations } from 'next-intl';

export interface HeroQuestion {
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  categoryName: string;
}

interface HeroSectionProps {
  previewQuestion?: HeroQuestion | null;
}

export function HeroSection({ previewQuestion }: HeroSectionProps) {
  const t = useTranslations('landing.hero');
  const trust = t.raw('trust') as string[];

  const preview: HeroQuestion = previewQuestion || {
    questionText: t('preview.fallbackQuestion'),
    options: t.raw('preview.fallbackOptions') as string[],
    correctAnswer: Number(t('preview.fallbackCorrectIndex')),
    explanation: t('preview.fallbackExplanation'),
    categoryName: t('preview.fallbackCategory'),
  };

  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/[0.08] via-background to-background">
      <div className="pointer-events-none absolute inset-0 bg-hero-grid" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 end-[-10%] h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative py-14 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Copy */}
          <div className="text-center lg:text-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur sm:text-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              {t('badge')}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl xl:text-[3.4rem]">
              {t('title')} <span className="text-primary">{t('titleHighlight')}</span>{' '}
              {t('titleSuffix')}
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
              {t('description')}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/register">
                  {t('ctaStart')}
                  <ArrowRight className="ms-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <a href="#sample-questions">
                  <BookOpen className="me-2 h-5 w-5" />
                  {t('ctaSamples')}
                </a>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
              {trust.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div
              className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-primary/20 via-primary/5 to-transparent blur-2xl"
              aria-hidden="true"
            />
            <div className="relative rounded-2xl border bg-card p-5 shadow-lift sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <ClipboardList className="h-3.5 w-3.5 text-primary" />
                  {t('preview.questionLabel')}
                </span>
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {preview.categoryName}
                </span>
              </div>

              <p className="mt-4 text-base font-semibold leading-relaxed text-foreground sm:text-[1.05rem]">
                {preview.questionText}
              </p>

              <ul className="mt-4 space-y-2.5">
                {preview.options.slice(0, 4).map((option, index) => {
                  const isCorrect = index === preview.correctAnswer;
                  return (
                    <li
                      key={index}
                      className={
                        isCorrect
                          ? 'flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/[0.07] px-3.5 py-2.5 text-sm font-medium text-foreground'
                          : 'flex items-start gap-3 rounded-xl border bg-background px-3.5 py-2.5 text-sm text-muted-foreground'
                      }
                    >
                      <span
                        className={
                          isCorrect
                            ? 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground'
                            : 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold text-muted-foreground'
                        }
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1 leading-relaxed">{option}</span>
                      {isCorrect && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 rounded-xl border border-primary/10 bg-primary/[0.05] p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Lightbulb className="h-3.5 w-3.5" />
                  {t('preview.explanationLabel')}
                </p>
                <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {preview.explanation}
                </p>
              </div>
            </div>

            {/* Floating stat cards (decorative preview of the dashboard) */}
            <div className="absolute -bottom-6 -start-4 hidden items-center gap-3 rounded-xl border bg-background/95 px-4 py-3 shadow-lift backdrop-blur sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div className="min-w-[7.5rem]">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {t('preview.progressTitle')} · {t('preview.progressLabel')}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-[78%] rounded-full bg-primary" />
                  </div>
                  <span className="text-xs font-bold text-foreground">{t('preview.progressValue')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
