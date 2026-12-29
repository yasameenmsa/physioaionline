import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HeroSection } from '@/components/features/landing/HeroSection';
import { StatsStrip } from '@/components/features/landing/StatsStrip';
import { FeaturesSection } from '@/components/features/landing/FeaturesSection';
import { HowItWorks } from '@/components/features/landing/HowItWorks';
import { SampleQuestions } from '@/components/features/landing/SampleQuestions';
import { PricingSection } from '@/components/features/landing/PricingSection';
import { FaqSection } from '@/components/features/landing/FaqSection';
import { CtaBand } from '@/components/features/landing/CtaBand';
import { Footer } from '@/components/features/landing/Footer';
import JsonLd from '@/components/seo/JsonLd';
import { getLandingStats, getSampleQuestions } from '@/lib/landing-data';
import { normalizeLocale } from '@/lib/seo';

export const revalidate = 3600;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const normalized = normalizeLocale(locale);
  setRequestLocale(normalized);

  const t = await getTranslations({ locale: normalized, namespace: 'landing' });
  const [samples, stats] = await Promise.all([getSampleQuestions(6), getLandingStats()]);

  const heroQuestion = samples[0]
    ? {
        questionText: samples[0].questionText,
        options: samples[0].options,
        correctAnswer: samples[0].correctAnswer,
        explanation: samples[0].explanation,
        categoryName: samples[0].category.name,
      }
    : null;

  const faqItems = t.raw('faq.items') as { q: string; a: string }[];
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <HeroSection previewQuestion={heroQuestion} />
      <StatsStrip questions={stats.questions} courses={stats.courses} categories={stats.categories} />
      <FeaturesSection />
      <HowItWorks />
      <SampleQuestions initialQuestions={samples.slice(0, 5)} />
      <PricingSection />
      <FaqSection />
      <CtaBand />
      <Footer />
      <JsonLd data={faqSchema} />
    </>
  );
}
