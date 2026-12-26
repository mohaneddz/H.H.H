import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { localizePath } from '@/i18n/localePath';
import { locales } from '@/i18n/messages';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', ...locales.flatMap((locale) => [localizePath('/results/', locale), localizePath('/profile', locale)])] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
