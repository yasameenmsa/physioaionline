import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SampleQuestions } from '@/components/features/landing/SampleQuestions';
import { Footer } from '@/components/features/landing/Footer';
import { getSampleQuestions } from '@/lib/landing-data';
import { buildMetadata, normalizeLocale } from '@/lib/seo';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';
  return buildMetadata({
    locale,
    path: '/sample-questions',
    title: isAr ? 'أسئلة نموذجية | PhysioAI' : 'Sample Questions | PhysioAI',
    description: isAr
      ? 'جرّب أسئلة نموذجية من امتحان مزاولة المهنة للعلاج الطبيعي في فلسطين مع شرح لكل إجابة.'
      : 'Try free sample questions from the Palestinian physiotherapy licensing exam, with a detailed explanation for every answer.',
  });
}

export default async function SampleQuestionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const normalized = normalizeLocale(locale);
  setRequestLocale(normalized);
  const t = await getTranslations({ locale: normalized, namespace: 'landing.sampleQuestions' });
  const samples = await getSampleQuestions(5);

  return (
    <>
      <div className="border-b bg-muted/30">
        <div className="container-page py-10 text-center sm:py-12">
          <span className="section-eyebrow">{t('question')}</span>
          <h1 className="section-title mt-4">{t('title')}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{t('description')}</p>
        </div>
      </div>
      <div>
        <SampleQuestions initialQuestions={samples} hideHeader />
      </div>
      <Footer />
    </>
  );
}
