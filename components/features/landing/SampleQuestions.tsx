'use client';

import { Link } from '@/i18n/routing';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  BookOpen,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export interface SampleQuestion {
  _id: string;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  imageUrl?: string;
  category: {
    name: string;
  };
}

interface SampleQuestionsProps {
  initialQuestions?: SampleQuestion[];
  hideHeader?: boolean;
}

export function SampleQuestions({ initialQuestions, hideHeader = false }: SampleQuestionsProps) {
  const [questions, setQuestions] = useState<SampleQuestion[]>(initialQuestions || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loading, setLoading] = useState(!initialQuestions || initialQuestions.length === 0);
  const t = useTranslations('landing.sampleQuestions');

  useEffect(() => {
    if (initialQuestions && initialQuestions.length > 0) return;

    fetch('/api/questions/sample?limit=5')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setQuestions(json.data);
        }
      })
      .catch(() => {
        setQuestions(getFallbackQuestions());
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <section id="sample-questions" className="scroll-mt-20 py-20 sm:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-4 h-8 w-48 animate-pulse rounded-lg bg-muted" />
            <div className="mx-auto mb-10 h-4 w-72 animate-pulse rounded bg-muted" />
            <div className="rounded-2xl border bg-card p-6 text-start shadow-soft sm:p-8">
              <div className="mb-4 h-5 w-40 animate-pulse rounded bg-muted" />
              <div className="mb-6 h-6 w-3/4 animate-pulse rounded bg-muted" />
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const handleAnswerSelect = (index: number) => {
    if (showExplanation) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
  };

  const goTo = (index: number) => {
    setCurrentIndex(index);
    setSelectedAnswer(null);
    setShowExplanation(false);
  };

  return (
    <section id="sample-questions" className="scroll-mt-20 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          {!hideHeader && (
            <div className="mb-10 text-center">
              <span className="section-eyebrow">
                <BookOpen className="h-3.5 w-3.5" />
                {t('question')} {currentIndex + 1} / {questions.length}
              </span>
              <h2 className="section-title mt-4">{t('title')}</h2>
              <p className="section-lead">{t('description')}</p>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border bg-card shadow-lift">
            {/* Progress bar */}
            <div className="h-1 w-full bg-muted" aria-hidden="true">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {t('category')}: {currentQuestion.category.name}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {t('question')} {currentIndex + 1} {t('of')} {questions.length}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold leading-relaxed text-foreground sm:text-xl">
                {currentQuestion.questionText}
              </h3>

              {currentQuestion.imageUrl && (
                <div className="mt-5 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentQuestion.imageUrl}
                    alt="Question illustration"
                    className="max-h-64 max-w-full rounded-xl border object-contain"
                  />
                </div>
              )}

              <div className="mt-6 space-y-2.5" role="group" aria-label={t('question')}>
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrectAnswer = index === currentQuestion.correctAnswer;

                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleAnswerSelect(index)}
                      disabled={showExplanation}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-start text-sm leading-relaxed transition-all sm:text-[0.95rem]',
                        showExplanation && isCorrectAnswer
                          ? 'border-primary/50 bg-primary/[0.07] text-foreground'
                          : showExplanation && isSelected && !isCorrect
                          ? 'border-destructive/50 bg-destructive/[0.06] text-foreground'
                          : showExplanation
                          ? 'border-border bg-card text-muted-foreground opacity-70'
                          : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/50'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          showExplanation && isCorrectAnswer
                            ? 'bg-primary text-primary-foreground'
                            : showExplanation && isSelected && !isCorrect
                            ? 'bg-destructive text-destructive-foreground'
                            : 'border bg-background text-muted-foreground'
                        )}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1">{option}</span>
                      {showExplanation && isCorrectAnswer && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                      )}
                      {showExplanation && isSelected && !isCorrect && (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showExplanation && (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'mt-6 rounded-xl border p-4 sm:p-5',
                    isCorrect
                      ? 'border-primary/25 bg-primary/[0.06]'
                      : 'border-destructive/25 bg-destructive/[0.05]'
                  )}
                >
                  <p
                    className={cn(
                      'flex items-center gap-2 text-sm font-semibold',
                      isCorrect ? 'text-primary' : 'text-destructive'
                    )}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Lightbulb className="h-4 w-4" />
                    )}
                    {isCorrect ? t('correct') : t('incorrect')}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}

              <div className="mt-7 flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => goTo(currentIndex - 1)}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
                  {t('previous')}
                </Button>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {questions.map((q, i) => (
                    <span
                      key={q._id}
                      className={cn(
                        'h-1.5 rounded-full transition-all',
                        i === currentIndex ? 'w-5 bg-primary' : 'w-1.5 bg-muted-foreground/30'
                      )}
                    />
                  ))}
                </div>
                <Button
                  onClick={() => goTo(currentIndex + 1)}
                  disabled={currentIndex === questions.length - 1}
                >
                  {t('next')}
                  <ChevronRight className="ms-1.5 h-4 w-4 rtl:rotate-180" />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="mb-4 text-sm text-muted-foreground">{t('prompt')}</p>
            <Button asChild size="lg">
              <Link href="/register">{t('cta')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function getFallbackQuestions(): SampleQuestion[] {
  return [
    {
      _id: '1',
      questionText: 'A complete medical history should be conducted how often?',
      options: ['Every visit', 'Only on the first visit', 'Every 6 months', 'Every year'],
      correctAnswer: 0,
      explanation:
        'A complete medical history should be reviewed at every visit to capture changes in the patient’s condition.',
      category: { name: 'Clinical Practice' },
    },
    {
      _id: '2',
      questionText: 'Which of the following is NOT a vital sign?',
      options: ['Blood pressure', 'Heart rate', 'Pain level', 'Hair colour'],
      correctAnswer: 3,
      explanation:
        'Hair colour is not a vital sign. The main vital signs are blood pressure, heart rate, respiratory rate, temperature and pain.',
      category: { name: 'Assessment' },
    },
  ];
}
