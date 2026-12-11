"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import type { Ref } from "react";
import { ProjectImage } from "@/components/project-image";
import { APPEAR_DURATION_CLASS } from "@/features/animations/constants/appear";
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
  /** La carte entière est un lien vers cette URL (ex. `/projects/{id}`). */
  href: string;
  visibilityClass: string;
  /** Délai CSS pour l'apparition en cascade (ms). */
  transitionDelayMs?: number;
  cardRef?: (node: HTMLElement | null) => void;
  dataProjectIndex?: number;
  /** Pour l'observer scroll-reveal (liste /projects). */
  dataRevealIndex?: number;
};

export function ProjectCard({
  imageSrc,
  imageAlt,
  title,
  description,
  stacks = [],
  href,
  visibilityClass,
  transitionDelayMs,
  cardRef,
  dataProjectIndex,
  dataRevealIndex,
}: ProjectCardProps) {
  const { t } = useI18n();
  const eyebrow = stacks
    .slice(0, 3)
    .map((stack) => stack.name)
    .join(" · ");
  const delayStyle =
    transitionDelayMs !== undefined
      ? ({ transitionDelay: `${transitionDelayMs}ms` } as const)
      : undefined;

  return (
    <li className="list-none h-full min-w-0">
      <Link
        href={href}
        ref={cardRef as Ref<HTMLAnchorElement>}
        data-project-index={dataProjectIndex}
        data-reveal-index={dataRevealIndex}
        style={delayStyle}
        className={`group flex min-w-0 flex-col gap-5 h-full rounded-3xl border outline-none ring-offset-2 ring-offset-background transition-all ease-out focus-visible:ring-2 focus-visible:ring-main bg-gray-100 dark:bg-dark-500 ${APPEAR_DURATION_CLASS} ${visibilityClass}`}
      >
        <div className="rounded-2xl border">
          <div className="relative aspect-4/3 overflow-hidden rounded-xl">
            <ProjectImage
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="(max-width: 767px) min(100vw - 3rem, 640px), 500px"
              className="object-cover scale-100 transition-transform duration-500 ease-out group-hover:scale-105 group-focus-visible:scale-105"
            />
          </div>
        </div>

        <div className="@container flex min-w-0 flex-col gap-4 p-4 grow">
          {eyebrow ? (
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
              {eyebrow}
            </p>
          ) : null}
          <h4 className="break-words font-semibold uppercase leading-[0.9] text-[clamp(1rem,12cqw,2.75rem)]">
            <span className="text-main">{title}</span>
          </h4>
          {description ? (
            <p className="line-clamp-3 text-base leading-7 text-gray-600 dark:text-gray-300">
              {description}
            </p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-main">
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
