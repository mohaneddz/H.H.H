import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AIMarkdown } from './aiMarkdown';

const render = (children: string) => renderToStaticMarkup(AIMarkdown({ children }));

describe('AI Markdown', () => {
  it('renders structured responses, including GFM tables', () => {
    const html = render('## Your result\n\nA **moderate** pattern.\n\n- First step\n- Second step\n\n| Area | Score |\n| --- | --- |\n| Replay | 7 |');
    expect(html).toContain('<h2>Your result</h2>');
    expect(html).toContain('<strong>moderate</strong>');
    expect(html).toContain('<li>First step</li>');
    expect(html).toContain('<table>');
  });

  it('blocks raw HTML, unsafe links, and remote images', () => {
    const html = render('<script>alert(1)</script>\n\n[bad](javascript:alert%281%29)\n\n![image description](https://example.com/tracker.png)');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<img');
    expect(html).toContain('image description');
  });
});
