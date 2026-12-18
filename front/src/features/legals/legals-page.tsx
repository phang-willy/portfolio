import { PageIntro } from "@/components/ui/page-intro";
import type { AppLocale } from "@/features/i18n/config/locales";
import { getDictionary } from "@/features/i18n/dictionaries/get-dictionary";
import { localizedAlternates } from "@/features/i18n/lib/localized-alternates";
import { openGraphLocaleFields } from "@/features/i18n/lib/opengraph-locale";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import { appName } from "@/lib/app-name";
import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";

export function buildLegalsMetadata(locale: AppLocale): Metadata {
  const d = getDictionary(locale);
  return {
    title: `${appName} - ${d.meta.legalsTitle}`,
    description: `${appName} - ${d.meta.legalsDescription}`,
    alternates: localizedAlternates("/legals", locale),
    openGraph: {
      title: `${appName} - ${d.meta.legalsTitle}`,
      description: `${appName} - ${d.meta.legalsDescription}`,
      ...openGraphLocaleFields(locale),
    },
  };
}

export function LegalsPage({ locale }: { locale: AppLocale }) {
  const d = getDictionary(locale);
  const t = d.legals;
  const contactHref = buildLocalizedPathname("/contact", locale);

  return (
    <section
      className="container mx-auto px-4 py-16 md:py-24"
      aria-labelledby="legals-page-title"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <PageIntro title={t.title} titleId="legals-page-title" />
        <article className="flex flex-col gap-2">
          <h2 className="font-oswald text-2xl font-semibold uppercase">
            {t.publicationDirector}
          </h2>
          <p>PHANG Willy</p>
        </article>
        <article className="flex flex-col gap-2">
          <h2 className="font-oswald text-2xl font-semibold uppercase">
            {t.hosting}
          </h2>
          <p>Hostinger International Ltd</p>
          <p>61 Lordou Vironos Street, 6023 Larnaca, Chypre</p>
        </article>
        <article className="flex flex-col gap-2">
          <h2 className="font-oswald text-2xl font-semibold uppercase">
            {t.contact}
          </h2>
          <p>
            {t.emailLabel}{" "}
            <Link
              href="mailto:pro.phang.willy@gmail.com"
              rel="noopener noreferrer"
              className="text-main transition-colors duration-200 hover:text-main/80"
            >
              pro.phang.willy@gmail.com
            </Link>
          </p>
          <p>
            {t.phoneLabel}{" "}
            <Link
              href="tel:+33698259462"
              rel="noopener noreferrer"
              className="text-main transition-colors duration-200 hover:text-main/80"
            >
              (+33) 06 98 25 94 62
            </Link>
          </p>
          <p>
            {t.linkedInLabel}{" "}
            <Link
              href="https://www.linkedin.com/in/phang-willy/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center text-main transition-colors duration-200 hover:text-main/80"
            >
              Phang Willy{" "}
              <LuArrowUpRight
                aria-hidden
                className="size-4 shrink-0 transition-opacity duration-200 xl:opacity-0 xl:group-hover:opacity-100 xl:group-focus-visible:opacity-100"
              />
              <span className="sr-only"> - {d.a11y.opensInNewWindow}</span>
            </Link>
          </p>
          <p>
            {t.contactLinkPrefix}{" "}
            <Link
              href={contactHref}
              className="text-main transition-colors duration-200 hover:text-main/80"
            >
              {t.contactPageLink}
            </Link>
          </p>
        </article>
        <article className="flex flex-col gap-2">
          <h2 className="font-oswald text-2xl font-semibold uppercase">
            {t.cookies}
          </h2>
          <p className="leading-7">{t.cookiesBody}</p>
        </article>
        <article className="flex flex-col gap-2">
          <h2 className="font-oswald text-2xl font-semibold uppercase">
            {t.personalData}
          </h2>
          <p className="leading-7">{t.pData1}</p>
          <p className="leading-7">
            {t.pData2Lead}{" "}
            <Link
              href="https://www.brevo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center text-main transition-colors duration-200 hover:text-main/80"
            >
              {t.pData2Brevo}{" "}
              <LuArrowUpRight
                aria-hidden
                className="size-4 shrink-0 transition-opacity duration-200 xl:opacity-0 xl:group-hover:opacity-100 xl:group-focus-visible:opacity-100"
              />
              <span className="sr-only"> - {d.a11y.opensInNewWindow}</span>
            </Link>
            {t.pData2Trail}
          </p>
          <p className="leading-7">{t.pData3}</p>
          <p className="leading-7">{t.pData4}</p>
          <p className="leading-7">
            {t.pData5Lead}{" "}
            <Link
              href="https://www.cnil.fr/fr/reglement-europeen-protection-donnees"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center text-main transition-colors duration-200 hover:text-main/80"
            >
              <span>{t.gdpr}</span>{" "}
              <LuArrowUpRight
                aria-hidden
                className="size-4 shrink-0 transition-opacity duration-200 xl:opacity-0 xl:group-hover:opacity-100 xl:group-focus-visible:opacity-100"
              />
              <span className="sr-only"> - {d.a11y.opensInNewWindow}</span>
            </Link>
            {t.pData5Trail}{" "}
            <Link
              href="mailto:pro.phang.willy@gmail.com"
              rel="noopener noreferrer"
              className="text-main transition-colors duration-200 hover:text-main/80"
            >
              pro.phang.willy@gmail.com
            </Link>
          </p>
        </article>
      </div>
    </section>
  );
}
