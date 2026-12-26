import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_Arabic, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import '../globals.css';
import { AppProviders } from '@/components/common/appProviders';
import { siteConfig } from '@/config/site';
import { isLocale } from '@/i18n/localePath';
import { locales, rtlLocales } from '@/i18n/messages';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

const notoArabic = Noto_Sans_Arabic({
  variable: '--font-arabic',
  subsets: ['arabic'],
});

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: ['/images/hero/home-hero.jpg'],
  },
  twitter: { card: 'summary_large_image', title: siteConfig.title, description: siteConfig.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f0ea' },
    { media: '(prefers-color-scheme: dark)', color: '#121a20' },
  ],
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} dir={rtlLocales.has(lang) ? 'rtl' : 'ltr'} className={`${inter.variable} ${playfair.variable} ${notoArabic.variable}`} data-scroll-behavior='smooth' suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var d=document.documentElement;var t=localStorage.getItem('happy-healthy-human-theme');d.dataset.theme=t==='dark'||t==='light'?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var p=location.pathname.split('/')[1];var l=p==='fr'||p==='ar'?p:localStorage.getItem('happy-healthy-human.locale');if(l==='fr'||l==='ar'){d.lang=l;d.dir=l==='ar'?'rtl':'ltr';}}catch(e){}})();",
          }}
        />
      </head>
      <body>
        <AppProviders locale={lang}>{children}</AppProviders>
      </body>
    </html>
  );
}

