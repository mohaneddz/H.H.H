import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/utils/cn';

export function AIMarkdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('ai-markdown min-w-0 text-sm leading-7', className)}>
      <Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
        // AI output should not load remote tracking images.
        img: ({ alt }) => <span>{alt}</span>,
        a: ({ href, children }) => <a href={href} target='_blank' rel='noopener noreferrer'>{children}</a>,
        table: ({ children }) => <div className='overflow-x-auto'><table>{children}</table></div>,
      }}>{children}</Markdown>
    </div>
  );
}
