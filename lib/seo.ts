import type { Metadata } from 'next';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://physioai.online').replace(/\/$/, '');
export const SITE_NAME = 'PhysioAI.online';
export const OG_IMAGE = '/og-image.png';

export type AppLocale = 'en' | 'ar';

export function normalizeLocale(locale: string): AppLocale {
  return locale === 'ar' ? 'ar' : 'en';
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

/** Returns "/en/courses" style path. `path` must not include the locale. */
export function localePath(locale: AppLocale, path = '/'): string {
  const clean = path === '/' || path === '' ? '' : path.startsWith('/') ? path : `/${path}`;
  return `/${locale}${clean}`;
}

interface BuildMetadataArgs {
  locale: string;
  title: string;
  description: string;
  /** Path without locale prefix, e.g. "/courses" or "/articles/my-post" */
  path?: string;
  image?: string | null;
  type?: 'website' | 'article';
  noIndex?: boolean;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
}

export function buildMetadata({
  locale: rawLocale,
  title,
  description,
  path = '/',
  image,
  type = 'website',
  noIndex = false,
  keywords,
  publishedTime,
  modifiedTime,
}: BuildMetadataArgs): Metadata {
  const locale = normalizeLocale(rawLocale);
  const cleanPath = path === '/' ? '' : path;
  const canonical = `${SITE_URL}/${locale}${cleanPath}`;
  const enUrl = `${SITE_URL}/en${cleanPath}`;
  const arUrl = `${SITE_URL}/ar${cleanPath}`;
  const imageUrl = absoluteUrl(image || OG_IMAGE);

  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description,
    keywords,
    alternates: {
      canonical,
      languages: {
        en: enUrl,
        ar: arUrl,
        'x-default': enUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
      type,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      ...(type === 'article' && (publishedTime || modifiedTime)
        ? {
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
        },
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    description:
      'Independent exam preparation platform for the Palestinian physiotherapy licensing exam: practice questions, explanations, courses and a clinical knowledge base.',
    founder: { '@type': 'Person', name: 'Yasmeen Awawdeh' },
    sameAs: ['https://www.linkedin.com/in/yasmin-msa'],
  };
}

export function websiteSchema(locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}
