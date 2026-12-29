import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';
import { connectDB } from '@/lib/db';
import News from '@/models/News';
import { buildMetadata, normalizeLocale } from '@/lib/seo';

const NewsArticleClient = dynamic(
  () => import('@/components/features/news/NewsArticleClient').then((m) => m.NewsArticleClient),
  { loading: () => <div className="min-h-screen bg-background" /> }
);

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';
  try {
    await connectDB();
    const item = await News.findOne({ slug, published: true })
      .select('title titleAr excerpt excerptAr content contentAr imageUrl publishedAt updatedAt')
      .lean();
    if (item) {
      const n = item as any;
      const title = isAr && n.titleAr ? n.titleAr : n.title;
      const plain = String((isAr && n.contentAr) || n.content || '')
        .replace(/[#*_>`\[\]()!-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const description = String((isAr && n.excerptAr) || n.excerpt || plain || title).slice(0, 160);
      return buildMetadata({
        locale,
        path: `/news/${slug}`,
        title: `${title} | PhysioAI`,
        description,
        image: n.imageUrl || undefined,
        type: 'article',
        publishedTime: n.publishedAt ? new Date(n.publishedAt).toISOString() : undefined,
        modifiedTime: n.updatedAt ? new Date(n.updatedAt).toISOString() : undefined,
      });
    }
  } catch (error) {
    console.error('news metadata failed', error);
  }
  return buildMetadata({
    locale,
    path: `/news/${slug}`,
    title: isAr ? 'خبر | PhysioAI' : 'News | PhysioAI',
    description: isAr ? 'خبر ومستجدات العلاج الطبيعي في فلسطين.' : 'Physiotherapy news and updates from Palestine.',
  });
}

export default async function NewsArticlePage({ params }: PageProps) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'news.detail' });
  await connectDB();

  const newsItem = await News.findOne({ slug, published: true })
    .populate('author', 'name')
    .lean();

  if (!newsItem) notFound();

  await News.updateOne({ slug }, { $inc: { viewCount: 1 } });

  const item = newsItem as any;
  const date = item.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen bg-background">
      <NewsArticleClient
        slug={String(item.slug)}
        title={String(item.title)}
        titleAr={item.titleAr ? String(item.titleAr) : null}
        content={String(item.content)}
        contentAr={item.contentAr ? String(item.contentAr) : null}
        imageUrl={item.imageUrl ? String(item.imageUrl) : null}
        tags={Array.isArray(item.tags) ? [...item.tags] : []}
        viewCount={Number(item.viewCount) + 1}
        authorName={item.author?.name || null}
        date={date}
        locale={locale}
        backLabel={t('back')}
        backToNewsLabel={t('backToNews')}
      />
    </div>
  );
}
