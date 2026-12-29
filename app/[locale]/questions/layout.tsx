import type { Metadata } from 'next';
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
    path: '/questions',
    title: isAr ? 'بنك الأسئلة | PhysioAI' : 'Practice Questions | PhysioAI',
    description: isAr
      ? 'تصفّح بنك أسئلة امتحان مزاولة المهنة للعلاج الطبيعي في فلسطين حسب التصنيف ومستوى الصعوبة.'
      : 'Browse the Palestinian physiotherapy licensing exam question bank by category and difficulty.',
    noIndex: true,
  });
}

export default function QuestionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
