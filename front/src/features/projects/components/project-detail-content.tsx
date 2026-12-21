"use client";

import Link from "next/link";
import { LuArrowLeft, LuArrowUpRight } from "react-icons/lu";
import { useMemo } from "react";
import { ProjectImage } from "@/components/project-image";
import { Reveal } from "@/features/animations/components/reveal";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import { ProjectRichContent } from "@/features/projects/components/project-rich-content";
import { formatDateForLocale } from "@/lib/date-format";
import type { ProjectRecord } from "@/lib/projects";
import { hasRichTextContent, plainTextFromHtml } from "@/lib/rich-text";
import { safeInlineSvg } from "@/lib/stack-icon";

type ProjectDetailContentProps = {
  project: ProjectRecord;
};

function StackIcon({ image }: { image: string | null }) {
  const markup = safeInlineSvg(image);
  if (!markup) return null;

  return (
    <span
      aria-hidden
      className="grid size-4 shrink-0 place-items-center **:fill-current **:stroke-current [&_svg]:size-full"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

export function ProjectDetailContent({ project }: ProjectDetailContentProps) {
  const { locale, t } = useI18n();
  const projectsIndexHref = buildLocalizedPathname("/projects", locale);
  const collatorLocale = locale === "en" ? "en" : "fr";

  const externalUrl = project.links.url;
  const githubUrl = project.links.github;
  const linkItems = [
    externalUrl
      ? { href: externalUrl, label: t.project.detail.siteDemo }
      : undefined,
    githubUrl
      ? { href: githubUrl, label: t.project.detail.sourceCode }
      : undefined,
  ].filter((item): item is { href: string; label: string } => Boolean(item));

  const sortedStacks = useMemo(
    () =>
      [...project.stacks].sort((a, b) =>
        a.name.localeCompare(b.name, collatorLocale, { sensitivity: "base" }),
      ),
    [collatorLocale, project.stacks],
  );

  const contentText = plainTextFromHtml(project.content);
  const showContent =
    hasRichTextContent(project.content) &&
    contentText !== project.description.trim();

  return (
    <div className="container mx-auto flex flex-col gap-10 px-4 py-16 md:py-24">
      <Reveal>
        <Link
          href={projectsIndexHref}
          className="inline-flex w-fit gap-2 items-center rounded-full bg-main px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-main/80"
        >
          <LuArrowLeft className="size-4" aria-hidden />
          {t.project.detail.backToProjects}
        </Link>
      </Reveal>

      <Reveal
        as="section"
        aria-label={`${project.name} - ${t.project.detail.heroPreview}`}
        className="relative h-[46vh] w-full overflow-hidden rounded-3xl bg-surface dark:bg-ink"
        delay={0.06}
      >
        <ProjectImage
          src={project.image}
          alt={project.imageAlt}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, min(100vw, 1200px)"
          className="object-contain"
        />
      </Reveal>

      <Reveal as="section" aria-labelledby="project-detail-title" delay={0.08}>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-main">
          {t.project.fallbackTitle}
        </p>
        <h1
          id="project-detail-title"
          className="mt-3 font-oswald text-4xl font-bold uppercase leading-[0.95] md:text-6xl"
        >
          {project.name}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-black/70 dark:text-white/70">
          {project.description}
        </p>
      </Reveal>

      {showContent ? <ProjectRichContent html={project.content} /> : null}

      {sortedStacks.length > 0 ? (
        <Reveal
          as="section"
          aria-labelledby="project-detail-stacks-heading"
          className="flex flex-col gap-4"
          delay={0.04}
        >
          <h2
            id="project-detail-stacks-heading"
            className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
          >
            {t.project.detail.stacks}
          </h2>
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {sortedStacks.map((stack) => (
              <li
                key={stack.id}
                className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-1.5 text-sm dark:border-white/15"
              >
                <StackIcon image={stack.image} />
                {stack.name}
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      {linkItems.length > 0 ? (
        <Reveal
          as="section"
          aria-labelledby="project-detail-links-heading"
          className="flex flex-col gap-4"
        >
          <h2
            id="project-detail-links-heading"
            className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
          >
            {t.project.detail.links}
          </h2>
          <ul className="flex list-none flex-col gap-3 p-0 sm:flex-row sm:flex-wrap">
            {linkItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-main px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-main/80"
                >
                  <span>{item.label}</span>
                  <span className="sr-only"> - {t.a11y.opensInNewWindow}</span>
                  <LuArrowUpRight className="size-4" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      <Reveal
        as="section"
        aria-labelledby="project-detail-information-heading"
        className="flex flex-col gap-3 border-t border-black/10 pt-8 dark:border-white/10"
      >
        <h2
          id="project-detail-information-heading"
          className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
        >
          {t.project.detail.information}
        </h2>
        <p className="text-sm text-black/60 dark:text-white/60">
          {t.project.detail.created}{" "}
          {formatDateForLocale(project.createdAt, locale)}
        </p>
        <p className="text-sm text-black/60 dark:text-white/60">
          {t.project.detail.updated}{" "}
          {formatDateForLocale(project.updatedAt, locale)}
        </p>
      </Reveal>
    </div>
  );
}
