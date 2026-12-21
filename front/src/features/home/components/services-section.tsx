"use client";

import Link from "next/link";
import { Reveal, RevealGroup } from "@/features/animations/components/reveal";
import type { ServiceItem } from "@/features/home/types";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import { LuArrowUpRight } from "react-icons/lu";

type ServicesSectionProps = {
  services: Array<ServiceItem>;
};

export function ServicesSection({ services }: ServicesSectionProps) {
  const { locale, t } = useI18n();
  const contactHref = buildLocalizedPathname("/contact", locale);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="container mx-auto grid grid-cols-1 gap-12 overflow-x-clip px-4 py-20 md:py-28"
    >
      <div className="grid grid-cols-1 gap-12 xl:grid-cols-12 xl:gap-16">
        <div className="flex flex-col gap-6 xl:sticky xl:top-24 xl:col-span-5 xl:self-start">
          <Reveal persist>
            <h2
              id="services-heading"
              className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
            >
              {t.services.badge}
            </h2>
          </Reveal>
          <Reveal persist delay={0.06}>
            <p className="font-oswald text-4xl font-bold uppercase leading-[0.95] md:text-5xl">
              <span>{t.services.titleLine1}</span>
              <br />
              <span>{t.services.titleLine2}</span>
            </p>
          </Reveal>
          <Reveal persist delay={0.12}>
            <p className="max-w-md text-lg leading-8 text-black/65 dark:text-white/65">
              {t.services.intro}
            </p>
          </Reveal>
          <Reveal persist delay={0.16}>
            <Link
              href={contactHref}
              className="inline-flex w-fit items-center rounded-full bg-main px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-main/80 focus-visible:bg-main/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black"
            >
              {t.services.contactCta}
            </Link>
          </Reveal>
        </div>
        <RevealGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:col-span-7">
          {services.map((service, index) => (
            <article
              key={service.title}
              data-reveal-item
              className="flex h-full flex-col gap-6 rounded-2xl border border-black/10 bg-surface p-6 dark:border-white/10 dark:bg-ink"
            >
              <span className="font-oswald text-sm tracking-[0.18em] text-main">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-oswald text-2xl font-semibold uppercase leading-tight">
                {service.title}
              </h3>
              <p className="text-base leading-7 text-black/70 dark:text-white/70">
                {service.description}
              </p>
              <Link
                href={contactHref}
                className="group mt-auto inline-flex items-center gap-2 text-sm font-semibold text-main"
              >
                <span>
                  {t.services.learnMoreForService.replace(
                    "{service}",
                    service.title,
                  )}
                </span>
                <LuArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </article>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
