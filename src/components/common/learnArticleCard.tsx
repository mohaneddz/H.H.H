import Link from '@/components/common/localeLink';
import { Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { routes } from '@/config/routes';
import type { LearnArticle } from '@/data/learn';
import { Tx } from '@/i18n/translated';

export function LearnArticleCard({ article }: { article: LearnArticle }) {
  return (
    <Link href={routes.article(article.id)} className='group'>
      <Card className='h-full space-y-3 transition group-hover:-translate-y-0.5 group-hover:border-[var(--color-primary)]/40'>
        <div className='flex items-center justify-between gap-3'>
          <p className='text-xs uppercase tracking-wide text-[var(--color-primary)]'><Tx>{article.topic}</Tx></p>
          <p className='inline-flex items-center gap-1 text-xs text-[var(--color-muted)]'>
            <Clock size={12} />
            {article.minutes}{' '}<Tx>min read</Tx>
          </p>
        </div>
        <h3 className='font-heading text-2xl text-[var(--color-text-strong)] group-hover:text-[var(--color-primary)]'><Tx>{article.title}</Tx></h3>
        <p className='text-sm text-[var(--color-muted)]'><Tx>{article.summary}</Tx></p>
      </Card>
    </Link>
  );
}
