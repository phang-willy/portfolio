"use client";

import { SocialLinks } from "@/components/social-links";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { socialLinksForLocale } from "@/features/i18n/lib/localized-site-data";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import Link from "next/link";

export function Footer() {
  const { locale, t } = useI18n();
  const socialLinks = socialLinksForLocale(locale);
  const year = new Date().getFullYear();
  const links = [
    {
      href: buildLocalizedPathname("/", locale),
      label: t.footer.home,
    },
    {
      href: buildLocalizedPathname("/projects", locale),
      label: t.footer.projects,
    },
    {
      href: buildLocalizedPathname("/contact", locale),
      label: t.footer.contact,
    },
    {
      href: buildLocalizedPathname("/legals", locale),
      label: t.footer.legals,
    },
  ];

  return (
    <footer className="mt-auto bg-[#07131f] text-white">
      <div className="h-1 bg-main" />
      <div className="container mx-auto grid gap-12 px-4 py-16 md:grid-cols-12 md:py-20">
        <div className="flex flex-col gap-5 md:col-span-5">
          <p className="font-oswald text-3xl font-semibold uppercase tracking-tight">
            Willy Phang
          </p>
          <p className="max-w-sm text-sm leading-7 text-white/70">
            {t.footer.tagline}
          </p>
          <SocialLinks links={socialLinks} />
        </div>

        <nav aria-label={t.footer.navTitle} className="md:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">
            {t.footer.navTitle}
          </p>
          <ul className="mt-4 flex flex-col gap-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm transition-colors duration-200 hover:text-main"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4 md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">
            {t.footer.ctaTitle}
          </p>
          <p className="max-w-xs text-sm leading-7 text-white/70">
            {t.footer.ctaBody}
          </p>
          <Link
            href={buildLocalizedPathname("/contact", locale)}
            className="inline-flex w-fit items-center rounded-full bg-main px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-main/80"
          >
            {t.footer.cta}
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-5 pr-16 text-sm text-white/55">
          <p>
            &copy; {year} PHANG Willy. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
