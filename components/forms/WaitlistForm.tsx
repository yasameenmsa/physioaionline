'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

const waitlistSchema = z.object({
  email: z.string().email(),
});

type WaitlistFormValues = z.infer<typeof waitlistSchema>;

interface WaitlistFormProps {
  onSuccess?: () => void;
  className?: string;
}

export function WaitlistForm({ onSuccess, className }: WaitlistFormProps) {
  const t = useTranslations('landing.notify');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WaitlistFormValues>({
    resolver: zodResolver(waitlistSchema),
  });

  const onSubmit = async (data: WaitlistFormValues) => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Failed to join waitlist');
      }

      setSubmitStatus('success');
      reset();
      onSuccess?.();
    } catch {
      setSubmitStatus('error');
      setErrorMessage(t('error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitStatus === 'success') {
    return (
      <div
        className={`flex items-center justify-center gap-2.5 rounded-xl border border-primary/25 bg-primary/[0.07] px-4 py-3 text-sm font-medium text-foreground ${className || ''}`}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
        {t('success')}
      </div>
    );
  }

  return (
    <div className={className}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex-1">
            <Label htmlFor="notify-email" className="sr-only">
              {t('emailLabel')}
            </Label>
            <Input
              id="notify-email"
              type="email"
              autoComplete="email"
              placeholder={t('emailPlaceholder')}
              {...register('email')}
              disabled={isSubmitting}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'notify-email-error' : undefined}
              className="h-11 bg-background"
            />
          </div>
          <Button type="submit" className="h-11 shrink-0 px-6" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                {t('joining')}
              </>
            ) : (
              t('cta')
            )}
          </Button>
        </div>

        {errors.email && (
          <p id="notify-email-error" className="text-start text-xs text-destructive">
            {t('invalidEmail')}
          </p>
        )}
        {submitStatus === 'error' && (
          <p className="text-start text-xs text-destructive" role="alert">
            {errorMessage || t('somethingWentWrong')}
          </p>
        )}
        <p className="text-start text-xs text-muted-foreground">{t('privacy')}</p>
      </form>
    </div>
  );
}
