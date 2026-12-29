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
    path: '/workshops',
    title: isAr ? 'ورش العمل | PhysioAI' : 'Physiotherapy Workshops | PhysioAI',
    description: isAr
      ? 'ورش عمل تفاعلية في العلاج الطبيعي: محتوى نصي وصور وفيديو لتعلم عملي ومنظّم.'
      : 'Interactive physiotherapy workshops with structured text, images and video for practical, organised learning.',
  });
}

export default function WorkshopsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
