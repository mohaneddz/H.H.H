import type { MetadataRoute } from 'next';
import { routes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { learnData } from '@/data/learn';
import { reflectionToolsData } from '@/data/reflectionTools';
import { testsData } from '@/data/tests';
import { localizePath } from '@/i18n/localePath';
import { locales } from '@/i18n/messages';
import { buildTestCatalog } from '@/utils/tests/catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    routes.home,
    routes.tests,
    routes.checkIn,
    routes.reflectionTools,
    routes.collections,
    routes.learn,
    routes.about,
    routes.privacy,
    routes.safetyPlan,
  ];

  const testPaths = buildTestCatalog(testsData).flatMap((entry) =>
    entry.variants.filter((variant) => variant.status !== 'pending').map((variant) => routes.test(variant.slug)),
  );

  const articlePaths = learnData.map((article) => routes.article(article.id));
  const toolPaths = reflectionToolsData.map((tool) => routes.tool(tool.id));

  return [...staticPaths, ...testPaths, ...articlePaths, ...toolPaths].flatMap((path) => {
    const languages = Object.fromEntries(locales.map((locale) => [locale, `${siteConfig.url}${localizePath(path, locale)}`]));
    return locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });
}
