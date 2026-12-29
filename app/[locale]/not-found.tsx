import { getLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Compass } from 'lucide-react';

export default async function NotFound() {
  let isAr = false;
  try {
    isAr = (await getLocale()) === 'ar';
  } catch {
    isAr = false;
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Compass className="h-7 w-7" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {isAr ? 'الصفحة غير موجودة' : 'Page not found'}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {isAr
            ? 'الصفحة التي تبحث عنها غير موجودة أو تم نقلها.'
            : "The page you're looking for doesn't exist or has been moved."}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {isAr ? 'العودة للرئيسية' : 'Back to home'}
          </Link>
          <Link
            href="/articles"
            className="inline-flex h-10 items-center justify-center rounded-lg border bg-background px-5 text-sm font-medium transition-colors hover:bg-accent"
          >
            {isAr ? 'تصفّح قاعدة المعرفة' : 'Browse the knowledge base'}
          </Link>
        </div>
      </div>
    </div>
  );
}
