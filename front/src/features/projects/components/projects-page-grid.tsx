"use client";

import { RevealGroup } from "@/features/animations/components/reveal";
import { ProjectCard } from "@/features/projects/components/project-card";
import type { AppLocale } from "@/features/i18n/config/locales";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import type { ProjectRecord } from "@/lib/projects";

type ProjectsPageGridProps = {
  projects: Array<ProjectRecord>;
  locale: AppLocale;
};

export function ProjectsPageGrid({ projects, locale }: ProjectsPageGridProps) {
  return (
    <RevealGroup
      as="ul"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          href={buildLocalizedPathname(`/projects/${project.id}`, locale)}
          imageSrc={project.image}
          imageAlt={project.imageAlt}
          title={project.name}
          description={project.description}
          stacks={project.stacks}
        />
      ))}
    </RevealGroup>
  );
}
