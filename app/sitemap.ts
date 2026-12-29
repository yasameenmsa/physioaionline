import type { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db';
import Article from '@/models/Article';
import Course from '@/models/Course';
import News from '@/models/News';
import Job from '@/models/Job';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

const LOCALES = ['en', 'ar'] as const;

const STATIC_PATHS: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/courses', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/articles', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/sample-questions', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/pricing', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/workshops', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/news', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/jobs', priority: 0.6, changeFrequency: 'weekly' },
];

function alternates(path: string) {
  const suffix = path === '/' ? '' : path;
  return {
    languages: {
      en: `${SITE_URL}/en${suffix}`,
      ar: `${SITE_URL}/ar${suffix}`,
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const item of STATIC_PATHS) {
    const suffix = item.path === '/' ? '' : item.path;
    for (const locale of LOCALES) {
      entries.push({
        url: `${SITE_URL}/${locale}${suffix}`,
        lastModified: now,
        changeFrequency: item.changeFrequency,
        priority: item.priority,
        alternates: alternates(item.path),
      });
    }
  }

  try {
    await connectDB();
    const [articles, courses, news, jobs] = await Promise.all([
      Article.find({ status: 'published' }).select('slug updatedAt publishedAt').lean(),
      Course.find({ published: true }).select('slug updatedAt').lean(),
      News.find({ published: true }).select('slug updatedAt publishedAt').lean(),
      Job.find({ published: true }).select('slug updatedAt publishedAt').lean(),
    ]);

    const addDynamic = (
      base: string,
      docs: any[],
      priority: number,
      changeFrequency: 'weekly' | 'monthly'
    ) => {
      for (const doc of docs) {
        if (!doc?.slug) continue;
        const path = `${base}/${doc.slug}`;
        const lastModified = doc.updatedAt || doc.publishedAt || now;
        for (const locale of LOCALES) {
          entries.push({
            url: `${SITE_URL}/${locale}${path}`,
            lastModified,
            changeFrequency,
            priority,
            alternates: alternates(path),
          });
        }
      }
    };

    addDynamic('/courses', courses as any[], 0.8, 'weekly');
    addDynamic('/articles', articles as any[], 0.7, 'monthly');
    addDynamic('/news', news as any[], 0.6, 'weekly');
    addDynamic('/jobs', jobs as any[], 0.6, 'weekly');
  } catch (error) {
    console.error('sitemap: failed to load dynamic routes', error);
  }

  return entries;
}
