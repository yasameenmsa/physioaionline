import type { Metadata } from 'next';
import '../globals.css';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Providers } from '@/components/providers';
import { Header } from '@/components/features/landing/Header';
import JsonLd from '@/components/seo/JsonLd';
import {
  buildMetadata,
  normalizeLocale,
  organizationSchema,
  websiteSchema,
} from '@/lib/seo';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';

  return buildMetadata({
    locale,
    path: '/',
    title: isAr
      ? 'فيزيو إيه آي أونلاين — التحضير لامتحان مزاولة المهنة للعلاج الطبيعي'
      : 'PhysioAI — Physiotherapy Licensing Exam Prep (Palestine)',
    description: isAr
      ? 'تدرّب على أسئلة من امتحانات مزاولة المهنة للعلاج الطبيعي في فلسطين، مع شروحات مفصّلة وتتبّع للتقدّم وكورسات ومقالات سريرية. ابدأ مجاناً.'
      : 'Practise with questions from past Palestinian physiotherapy licensing exams, learn from detailed explanations, track your progress, and explore free courses and clinical articles. Start free.',
    keywords: isAr
      ? ['امتحان مزاولة المهنة', 'العلاج الطبيعي', 'فلسطين', 'أسئلة امتحان', 'تأهيل']
      : [
          'physiotherapy',
          'physical therapy',
          'Palestinian licensing exam',
          'physiotherapy exam prep',
          'NPTE',
          'rehabilitation',
          'evidence-based practice',
        ],
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const normalized = normalizeLocale(locale);
  setRequestLocale(normalized);

  const messages = await getMessages();
  const isAr = normalized === 'ar';

  return (
    <html lang={normalized} dir={isAr ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href={isAr ? '/fonts/NotoSansArabic-arabic.woff2' : '/fonts/Inter-latin.woff2'}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans antialiased">
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main id="main-content" className="flex-1 focus:outline-none">
                {children}
              </main>
            </div>
          </Providers>
        </NextIntlClientProvider>
        <JsonLd data={[organizationSchema(), websiteSchema(normalized)]} />
      </body>
    </html>
  );
}
