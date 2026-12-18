"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { Reveal, RevealGroup } from "@/features/animations/components/reveal";
import type { ProjectItem } from "@/features/home/types";
import { ProjectCard } from "@/features/projects/components/project-card";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";

type ProjectsSectionProps = {
  projects: Array<ProjectItem>;
};

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { locale, t } = useI18n();
  const projectsHref = buildLocalizedPathname("/projects", locale);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="container mx-auto flex flex-col gap-12 overflow-x-clip px-4 py-20 md:py-28"
    >
      <div className="grid grid-cols-1 items-end gap-6 xl:grid-cols-2">
        <div className="flex flex-col gap-5">
          <Reveal>
            <h2
              id="projects-heading"
              className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
            >
              {t.project.badge}
            </h2>
          </Reveal>
          <Reveal delay={0.06}>
            <h3 className="font-oswald text-4xl font-bold uppercase leading-[0.95] md:text-5xl">
              {t.project.title}
            </h3>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <p className="max-w-xl text-lg leading-8 text-black/60 xl:justify-self-end dark:text-white/60">
            {t.project.description}
          </p>
        </Reveal>
      </div>
      {projects.length === 0 ? (
        <p className="text-lg leading-8 text-black/60 dark:text-white/60">
          {t.project.empty}
        </p>
      ) : (
        <>
          <RevealGroup
            as="ul"
            className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4"
          >
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                imageSrc={project.imageSrc}
                imageAlt={project.imageAlt}
                title={project.title}
                description={project.description}
                stacks={project.stacks}
                href={buildLocalizedPathname(`/projects/${project.id}`, locale)}
              />
            ))}
          </RevealGroup>
          <div className="flex justify-center">
            <Link
              href={projectsHref}
              className="group inline-flex items-center gap-3 rounded-full bg-main px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-main/80 focus-visible:bg-main/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main"
            >
              <span>{t.project.seeAll}</span>
              <LuArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
