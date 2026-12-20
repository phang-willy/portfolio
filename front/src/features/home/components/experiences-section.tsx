"use client";

import { Reveal } from "@/features/animations/components/reveal";
import type { ExperienceItem } from "@/features/home/types";
import { useI18n } from "@/features/i18n/hooks/use-i18n";

type ExperiencesSectionProps = {
  experiences: Array<ExperienceItem>;
};

export function ExperiencesSection({ experiences }: ExperiencesSectionProps) {
  const { t } = useI18n();

  return (
    <section
      id="experiences"
      aria-labelledby="experiences-heading"
      className="overflow-x-clip bg-surface py-20 md:py-28 dark:bg-ink"
    >
      <div className="container mx-auto grid grid-cols-1 gap-12 p-4">
        <div className="grid grid-cols-1 items-end gap-6 xl:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Reveal>
              <h2
                id="experiences-heading"
                className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
              >
                {t.experiences.badge}
              </h2>
            </Reveal>
            <Reveal delay={0.06}>
              <h3 className="font-oswald text-4xl font-bold uppercase leading-[0.95] md:text-5xl">
                {t.experiences.title}
              </h3>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-xl text-lg leading-8 text-black/60 xl:justify-self-end dark:text-white/60">
              {t.experiences.description}
            </p>
          </Reveal>
        </div>
      </div>

      {experiences.length === 0 ? (
        <p className="text-lg leading-8 text-black/60 dark:text-white/60">
          {t.experiences.empty}
        </p>
      ) : (
        <ul className="border-t border-black/10 dark:border-white/10">
          {experiences.map((experience) => (
            <Reveal as="li" key={experience.id}>
              <article className="border-b border-black/10 transition-colors duration-200 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5">
                <div className="grid grid-cols-1 items-center gap-4 py-8 md:grid-cols-2 md:gap-10 container mx-auto px-4">
                  <div className="flex flex-col gap-3">
                    <h4 className="font-oswald text-2xl font-semibold uppercase leading-tight">
                      {experience.role}
                    </h4>
                    <div className="flex flex-col gap-1 text-black/60 dark:text-white/60">
                      <p>
                        <span>{experience.company}</span>
                        {experience.contractType ? (
                          <>
                            <span> - </span>
                            <span>{experience.contractType}</span>
                          </>
                        ) : null}
                      </p>
                      <p>{experience.summary}</p>
                    </div>
                  </div>
                  <p className="flex items-center gap-3 font-oswald text-3xl font-semibold uppercase tracking-tight md:justify-end md:text-5xl">
                    <span>{experience.startYear}</span>
                    <span className="text-main">-</span>
                    <span>{experience.endYear || t.experiences.present}</span>
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
}
