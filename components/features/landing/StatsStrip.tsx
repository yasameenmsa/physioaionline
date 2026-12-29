import { useLocale, useTranslations } from 'next-intl';

interface StatsStripProps {
  questions: number;
  courses: number;
  categories: number;
}

export function StatsStrip({ questions, courses, categories }: StatsStripProps) {
  const t = useTranslations('landing.stats');
  const locale = useLocale();
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US').format(n);

  const items = [
    { value: `${fmt(questions)}+`, label: t('questions') },
    { value: `${fmt(courses)}+`, label: t('courses') },
    { value: fmt(categories), label: t('categories') },
    { value: locale === 'ar' ? 'ع / EN' : 'AR / EN', label: t('languages') },
  ];

  return (
    <section className="border-b bg-card">
      <div className="container-page grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={
              'px-2 text-center md:px-4 ' +
              (index > 0 ? 'md:border-s md:border-border' : '') +
              (index % 2 === 1 ? ' border-s border-border md:border-s' : '')
            }
          >
            <p className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {item.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
