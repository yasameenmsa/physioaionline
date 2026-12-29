import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { AuthShell } from '@/components/auth/AuthShell';
import { buildMetadata, normalizeLocale } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';
  return buildMetadata({
    locale,
    path: '/reset-password',
    title: isAr ? 'تعيين كلمة مرور جديدة | PhysioAI' : 'Reset Password | PhysioAI',
    description: isAr ? 'عيّن كلمة مرور جديدة لحسابك في PhysioAI.' : 'Set a new password for your PhysioAI account.',
    noIndex: true,
  });
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="text-center text-muted-foreground">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
