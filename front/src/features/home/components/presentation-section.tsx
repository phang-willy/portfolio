"use client";

import Image from "next/image";
import { SocialLinks, type SocialLink } from "@/components/social-links";
import { Reveal } from "@/features/animations/components/reveal";
import { useI18n } from "@/features/i18n/hooks/use-i18n";

type PresentationSectionProps = {
  socialLinks: Array<SocialLink>;
};

export function PresentationSection({ socialLinks }: PresentationSectionProps) {
  const { t } = useI18n();

  return (
    <section
      id="presentation"
      aria-labelledby="presentation-heading"
      className="container relative mx-auto flex flex-col justify-center px-4 py-12 md:min-h-[calc(100dvh-5.5rem)] md:py-16"
    >
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(11rem,20rem)] md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,22rem)] lg:gap-x-16">
        <div className="@container min-w-0 md:col-start-1 md:row-start-1">
          <h1
            id="presentation-heading"
            className="font-bold uppercase leading-[0.82] text-[clamp(2.75rem,12cqw,8.25rem)] mt-4"
          >
            <span className="sr-only">PHANG Willy</span>
            <span className="block">{t.presentation.titleLine1}</span>
            <span className="mt-4 block">{t.presentation.titleLine2}</span>
          </h1>
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="relative mx-auto aspect-square w-full md:max-w-none">
            <Image
              src="/profile.webp"
              alt={t.presentation.profileImageAlt}
              fill
              preload
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 767px) 288px, 352px"
              className="rounded-[1.75rem] object-cover ring-1 ring-black/10 dark:ring-white/15"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 md:col-start-1 md:row-start-2">
          <Reveal immediate delay={0.08} className="font-medium">
            <p>{t.presentation.greeting1}</p>
            <p>{t.presentation.greeting2}</p>
            <p>{t.presentation.greeting3}</p>
          </Reveal>
          <Reveal immediate delay={0.2}>
            <SocialLinks links={socialLinks} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
