"use client";

import Image from "next/image";
import { Reveal } from "@/features/animations/components/reveal";
import { useI18n } from "@/features/i18n/hooks/use-i18n";

export function MessageSection() {
  const { t } = useI18n();

  return (
    <section
      id="message"
      aria-label={t.message.sectionAriaLabel}
      className="overflow-x-clip bg-surface py-20 md:py-28 dark:bg-ink"
    >
      <div className="container mx-auto px-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 text-center">
          <Reveal>
            <p className="text-lg leading-relaxed text-black/70 italic md:text-2xl dark:text-white/75">
              {t.message.quote1a}
              <br />
              {t.message.quote1b}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="text-lg leading-relaxed text-black/70 italic md:text-2xl dark:text-white/75">
              {t.message.quote2}
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-lg leading-relaxed text-black/70 italic md:text-2xl dark:text-white/75">
              {t.message.quote3}
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mx-auto h-px w-full max-w-xs bg-main/40" />
          </Reveal>
          <Reveal delay={0.22}>
            <div className="flex items-center justify-center gap-4">
              <span className="relative block size-14 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/15">
                <Image
                  src="/profile.webp"
                  alt={t.message.profileAlt}
                  fill
                  sizes="56px"
                  loading="lazy"
                  className="object-cover"
                />
              </span>
              <div className="text-left">
                <p className="font-oswald text-xl font-semibold uppercase">
                  {t.message.name}
                </p>
                <p className="text-sm text-black/55 dark:text-white/55">
                  {t.message.role}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
