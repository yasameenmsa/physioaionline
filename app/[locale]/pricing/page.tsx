import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PricingSection } from '@/components/features/landing/PricingSection';
import { FaqSection } from '@/components/features/landing/FaqSection';
import { Footer } from '@/components/features/landing/Footer';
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
    path: '/pricing',
    title: isAr ? 'الأسعار | PhysioAI' : 'Pricing | PhysioAI',
    description: isAr
      ? 'ابدأ مجاناً بأسئلة تدريبية يومية. خطط بريميوم واحترافي قادمة قريباً مع أسئلة غير محدودة وتحليلات مفصّلة.'
      : 'Start free with daily practice questions. Premium and Pro plans with unlimited questions and deeper analytics are launching soon.',
  });
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const normalized = normalizeLocale(locale);
  setRequestLocale(normalized);
  const t = await getTranslations({ locale: normalized, namespace: 'landing.pricing' });
  const isAr = normalized === 'ar';

  return (
    <>
      <div className="border-b bg-background">
        <div className="container-page py-10 text-center sm:py-12">
          <span className="section-eyebrow">{t('eyebrow')}</span>
          <h1 className="section-title mt-4">{t('title')}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{t('description')}</p>
        </div>
      </div>

      <PricingSection hideHeading />

      <section className="bg-background py-12">
        <div className="container-page text-center">
          <h2 className="text-xl font-semibold">{isAr ? 'هل تحتاج خطة مخصّصة؟' : 'Need a custom plan?'}</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
            {isAr ? (
              <>
                للمجموعات والجامعات: راسلنا على{' '}
                <a href="mailto:yasmeenawawdehm@gmail.com" className="font-medium text-primary hover:underline">
                  yasmeenawawdehm@gmail.com
                </a>
              </>
            ) : (
              <>
                For groups and universities, email{' '}
                <a href="mailto:yasmeenawawdehm@gmail.com" className="font-medium text-primary hover:underline">
                  yasmeenawawdehm@gmail.com
                </a>
              </>
            )}
          </p>
        </div>
      </section>

      <FaqSection />
      <Footer />
    </>
  );
}
