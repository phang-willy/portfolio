"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { ProjectImage } from "@/components/project-image";
import { useI18n } from "@/features/i18n/hooks/use-i18n";

export type ProjectCardStack = {
  name: string;
  image: string | null;
};

export type ProjectCardProps = {
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
  stacks?: Array<ProjectCardStack>;
  href: string;
};

export function ProjectCard({
  imageSrc,
  imageAlt,
  title,
  description,
  stacks = [],
  href,
}: ProjectCardProps) {
  const { t } = useI18n();
  const eyebrow = stacks
    .slice(0, 3)
    .map((stack) => stack.name)
    .join(" · ");

  return (
    <li data-reveal-item className="h-full min-w-0">
      <Link
        href={href}
        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white outline-none transition-colors duration-200 hover:border-main/50 focus-visible:ring-2 focus-visible:ring-main dark:border-white/10 dark:bg-white/5"
      >
        <div className="relative aspect-4/3 overflow-hidden bg-surface dark:bg-black border-b">
          <ProjectImage
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 767px) min(100vw - 3rem, 640px), 500px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
          />
        </div>
        <div className="flex grow flex-col gap-3 p-5">
          {eyebrow ? (
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-black/50 dark:text-white/50">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="font-oswald text-2xl font-semibold uppercase leading-tight text-main">
            {title}
          </h3>
          {description ? (
            <p className="line-clamp-3 text-base leading-7 text-black/70 dark:text-white/70">
              {description}
            </p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-main">
            {t.project.open}
            <LuArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </li>
  );
}
