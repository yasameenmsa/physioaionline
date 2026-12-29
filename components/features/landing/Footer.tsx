'use client';

import { Link } from '@/i18n/routing';
import { Activity, Mail, Linkedin } from 'lucide-react';
import { useTranslations } from 'next-intl';

const learnLinks = [
  { key: 'questions', href: '/sample-questions' },
  { key: 'knowledgeBase', href: '/articles' },
  { key: 'courses', href: '/courses' },
  { key: 'workshops', href: '/workshops' },
] as const;

const careerLinks = [
  { key: 'jobs', href: '/jobs' },
  { key: 'news', href: '/news' },
  { key: 'pricing', href: '/pricing' },
] as const;

export function Footer() {
  const t = useTranslations('landing.footer');
  const tl = useTranslations('landing.footer.links');
  const tc = useTranslations('landing.footer.contact');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/30">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          <div className="max-w-sm space-y-4">
            <Link href="/" className="flex items-center gap-2.5" aria-label="PhysioAI.online">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Activity className="h-5 w-5" strokeWidth={2.5} />
              </span>
              <span className="text-lg font-bold tracking-tight text-foreground">
                Physio<span className="text-primary">AI</span>
                <span className="font-normal text-muted-foreground">.online</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">{t('description')}</p>
            <p className="text-xs leading-relaxed text-muted-foreground/80">{t('disclaimer')}</p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">{t('colLearn')}</h4>
            <ul className="space-y-2.5 text-sm">
              {learnLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {tl(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">{t('colCareer')}</h4>
            <ul className="space-y-2.5 text-sm">
              {careerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {tl(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">{t('colContact')}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="mailto:yasmeenawawdehm@gmail.com"
                  className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Mail className="h-4 w-4" />
                  {tc('email')}
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/yasmin-msa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Linkedin className="h-4 w-4" />
                  {tc('linkedin')}
                </a>
              </li>
              <li>
                <a
                  href="mailto:yasmeenawawdehm@gmail.com?subject=Custom%20plan%20for%20PhysioAI"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {tc('customPlan')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground sm:text-sm">
            &copy; {year} PhysioAI.online. {t('rights')}
          </p>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {t('madeWith')} <span className="text-red-500">&hearts;</span> {t('by')}{' '}
            <a
              href="https://www.linkedin.com/in/yasmin-msa"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              Yasmeen Awawdeh
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
