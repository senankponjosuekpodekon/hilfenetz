import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import Script from "next/script";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CookieBanner, ConsentUpdater } from "@/components/analytics";
import { TrackPage } from "@/components/analytics/track-page";
import MetaPixel from "@/components/MetaPixel";
import { MetaPageView } from "@/components/meta-page-view";

const GTAG_ID = "AW-18382054204";

const GTAG_INIT = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied',
    'wait_for_update': 500
  });
  gtag('js', new Date());
  gtag('config', '${GTAG_ID}');
`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: {
      default: `HilfeNetz — ${t("home")}`,
      template: "%s — HilfeNetz",
    },
    description: t("home"),
    alternates: localeAlternates(locale),
    openGraph: {
      locale,
      title: `HilfeNetz — ${t("home")}`,
      description: t("home"),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("common");

  return (
    <div className="flex min-h-screen flex-col bg-background text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-trust focus:px-4 focus:py-2 focus:text-white"
      >
        {t("skipToContent")}
      </a>
      <NextIntlClientProvider locale={locale}>
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
        <Script id="gtag-init" strategy="beforeInteractive">
          {GTAG_INIT}
        </Script>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`}
          strategy="beforeInteractive"
        />
        <TrackPage locale={locale} />
        <MetaPixel />
        <MetaPageView />
        <ConsentUpdater />
        <CookieBanner
          labels={{
            title: t("cookieConsent.title"),
            description: t("cookieConsent.description"),
            accept: t("cookieConsent.accept"),
            reject: t("cookieConsent.reject"),
          }}
        />
      </NextIntlClientProvider>
    </div>
  );
}
