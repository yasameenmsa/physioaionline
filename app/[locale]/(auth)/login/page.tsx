import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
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
    path: '/login',
    title: isAr ? 'تسجيل الدخول | PhysioAI' : 'Log In | PhysioAI',
    description: isAr
      ? 'سجّل الدخول إلى حسابك في PhysioAI لمتابعة التدريب على أسئلة امتحان مزاولة المهنة.'
      : 'Log in to your PhysioAI account to continue practising for the Palestinian physiotherapy licensing exam.',
    noIndex: true,
  });
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="text-center text-muted-foreground">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
