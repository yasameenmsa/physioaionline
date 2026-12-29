import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/en/admin/',
          '/ar/admin/',
          '/en/dashboard/',
          '/ar/dashboard/',
          '/en/login',
          '/ar/login',
          '/en/register',
          '/ar/register',
          '/en/forgot-password',
          '/ar/forgot-password',
          '/en/reset-password',
          '/ar/reset-password',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
