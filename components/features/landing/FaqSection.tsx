import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';

export function FaqSection() {
  const t = useTranslations('landing.faq');
  const items = t.raw('items') as { q: string; a: string }[];

  return (
    <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">{t('eyebrow')}</span>
          <h2 className="section-title mt-4">{t('title')}</h2>
          <p className="section-lead">{t('description')}</p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-3">
          {items.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border bg-card px-5 py-4 shadow-soft transition-colors open:border-primary/25"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden sm:text-base">
                {item.q}
                <Plus
                  className="h-4 w-4 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
