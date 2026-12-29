import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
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
    path: '/forgot-password',
    title: isAr ? 'استعادة كلمة المرور | PhysioAI' : 'Forgot Password | PhysioAI',
    description: isAr ? 'استعد كلمة المرور لحسابك في PhysioAI.' : 'Reset the password for your PhysioAI account.',
    noIndex: true,
  });
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
