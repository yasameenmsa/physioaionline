import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';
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
    path: '/register',
    title: isAr ? 'إنشاء حساب مجاني | PhysioAI' : 'Create a Free Account | PhysioAI',
    description: isAr
      ? 'أنشئ حساباً مجانياً وابدأ التدريب على أسئلة امتحان مزاولة المهنة للعلاج الطبيعي في فلسطين.'
      : 'Create a free PhysioAI account and start practising with questions from the Palestinian physiotherapy licensing exam.',
  });
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  );
}
