import { PageIntro } from "@/components/ui/page-intro";
import { ContactForm } from "@/components/contact/contact-form";
import { SocialLinks } from "@/components/social-links";
import { ContactMap } from "@/features/contact/contact-map";
import type { AppLocale } from "@/features/i18n/config/locales";
import { getDictionary } from "@/features/i18n/dictionaries/get-dictionary";
import { localizedAlternates } from "@/features/i18n/lib/localized-alternates";
import { socialLinksForLocale } from "@/features/i18n/lib/localized-site-data";
import { openGraphLocaleFields } from "@/features/i18n/lib/opengraph-locale";
import { appName } from "@/lib/app-name";
import type { Metadata } from "next";

export function buildContactMetadata(locale: AppLocale): Metadata {
  const d = getDictionary(locale);
  return {
    title: `${appName} - ${d.contact.metaTitle}`,
    description: `${appName} - ${d.contact.metaDescription}`,
    alternates: localizedAlternates("/contact", locale),
    openGraph: {
      title: `${appName} - ${d.contact.metaTitle}`,
      description: `${appName} - ${d.contact.metaDescription}`,
      ...openGraphLocaleFields(locale),
    },
  };
}

export function ContactPage({ locale }: { locale: AppLocale }) {
  const d = getDictionary(locale);
  const socialLinks = socialLinksForLocale(locale);

  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      <PageIntro
        title={d.contact.title}
        titleId="contact-page-title"
        intro={d.contact.intro}
      />
      <div className="mt-12 grid grid-cols-1 items-start gap-10 xl:grid-cols-2 xl:gap-14">
        <aside className="flex flex-col gap-6">
          <ContactMap />
          <SocialLinks links={socialLinks} />
        </aside>
        <section aria-labelledby="contact-page-title">
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
