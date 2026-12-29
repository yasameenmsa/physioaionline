import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { connectDB } from '@/lib/db';
import { auth } from '@/lib/auth';
import { buildMetadata, normalizeLocale, absoluteUrl, SITE_URL } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import Article from '@/models/Article';
import UserModel from '@/models/User';
import { formatDate, formatDateTime } from '@/lib/utils';
import { SafeImage } from '@/components/ui/SafeImage';
import { ArticleActions } from '@/components/features/articles/ArticleActions';
import { DeleteArticleButton } from '@/components/features/articles/DeleteArticleButton';
import { ArticleBlocks } from '@/components/features/articles/ArticleBlocks';
import type { Block } from '@/lib/blocks';
import { ArrowLeft, BookOpen, Eye, Clock, User, Hash, Pencil } from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const isAr = normalizeLocale(locale) === 'ar';
  try {
    await connectDB();
    const article = await Article.findOne({ slug, status: 'published' })
      .select('title excerpt body imageUrl updatedAt publishedAt')
      .lean();
    if (article) {
      const a = article as any;
      const plainBody = String(a.body || '')
        .replace(/[#*_>`\[\]()!-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const description = String(a.excerpt || plainBody || a.title).slice(0, 160);
      const published = a.publishedAt || a.createdAt;
      return buildMetadata({
        locale,
        path: `/articles/${slug}`,
        title: `${a.title} | PhysioAI`,
        description,
        image: a.imageUrl || undefined,
        type: 'article',
        publishedTime: published ? new Date(published).toISOString() : undefined,
        modifiedTime: a.updatedAt ? new Date(a.updatedAt).toISOString() : undefined,
      });
    }
  } catch (error) {
    console.error('article metadata failed', error);
  }
  return buildMetadata({
    locale,
    path: `/articles/${slug}`,
    title: isAr ? 'مقال | PhysioAI' : 'Article | PhysioAI',
    description: isAr ? 'مقال علاج طبيعي قائم على الأدلة.' : 'An evidence-based physiotherapy article.',
  });
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug, locale } = await params;
  const session = await auth();
  const t = await getTranslations({ locale, namespace: 'articles.detail' });
  await connectDB();

  const article = await Article.findOne({ slug })
    .populate('category', 'name slug')
    .populate('author', '_id name')
    .lean();

  if (!article || article.status !== 'published') {
    notFound();
  }

  const a = article as any;

  return (
    <div className="min-h-screen bg-background">
      <article className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('back')}
          </Link>

          <div className="mb-8">
            <div className="aspect-video w-full rounded-lg overflow-hidden mb-6 bg-muted">
              <SafeImage
                src={a.imageUrl || '/placeholder.svg'}
                alt={a.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2 mb-4">
              {a.category && (
                <Link
                  href={`/articles?category=${a.category._id}`}
                  className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary hover:bg-primary/20"
                >
                  {a.category.name}
                </Link>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{a.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {a.author && (
                <span className="flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  {a.author.name}
                </span>
              )}
              {a.publishedAt && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {formatDate(a.publishedAt)}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                {a.viewCount + 1} {t('views')}
              </span>
              <ArticleActions articleId={a._id.toString()} slug={a.slug} />
              {session?.user?.id && a.author?._id?.toString() === session.user.id && (
                <Link
                  href={`/dashboard/contributions/${a.slug}/edit`}
                  className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                  {t('edit')}
                </Link>
              )}
              {session?.user?.role === 'admin' && (
                <DeleteArticleButton slug={a.slug} redirectTo="/articles" />
              )}
              {a.tags?.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Hash className="h-4 w-4" />
                  {a.tags.join(', ')}
                </span>
              )}
            </div>
          </div>

          {a.blocks ? (
            <div className="max-w-none">
              <ArticleBlocks
                blocks={(() => {
                  try { return JSON.parse(a.blocks) as Block[]; } catch { return []; }
                })()}
              />
            </div>
          ) : (
            <div className="prose prose-gray max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-primary prose-img:rounded-lg">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {a.body}
              </ReactMarkdown>
            </div>
          )}

          {a.references?.length > 0 && (
            <div className="mt-12 pt-8 border-t">
              <h2 className="text-xl font-semibold mb-4">{t('references')}</h2>
              <ol className="space-y-2">
                {a.references.map((ref: string, i: number) => (
                  <li key={i} className="text-sm text-muted-foreground">
                    <a
                      href={ref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {ref}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="mt-8 pt-4 border-t text-xs text-muted-foreground">
            {t('lastUpdated')}: {formatDateTime(a.updatedAt)}
          </div>
        </div>
      </article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: a.title,
          description: a.excerpt || undefined,
          image: a.imageUrl ? absoluteUrl(a.imageUrl) : undefined,
          datePublished: a.publishedAt ? new Date(a.publishedAt).toISOString() : undefined,
          dateModified: a.updatedAt ? new Date(a.updatedAt).toISOString() : undefined,
          inLanguage: normalizeLocale(locale),
          author: { '@type': 'Person', name: a.author?.name || 'Yasmeen Awawdeh' },
          publisher: { '@type': 'Organization', name: 'PhysioAI.online', url: SITE_URL },
          mainEntityOfPage: `${SITE_URL}/${normalizeLocale(locale)}/articles/${a.slug}`,
        }}
      />
    </div>
  );
}
