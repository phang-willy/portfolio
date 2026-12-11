"use client";

import Link from "next/link";
import { BsFileEarmarkFill, BsGithub, BsLinkedin } from "react-icons/bs";
import type { IconType } from "react-icons";
import { useI18n } from "@/features/i18n/hooks/use-i18n";

export type SocialLink = {
  href: string;
  label: string;
  icon: "github" | "linkedin" | "cv";
};

const SOCIAL_ICONS: Record<SocialLink["icon"], IconType> = {
  github: BsGithub,
  linkedin: BsLinkedin,
  cv: BsFileEarmarkFill,
};

type SocialLinksProps = {
  links: Array<SocialLink>;
};

export function SocialLinks({ links }: SocialLinksProps) {
  const { t } = useI18n();

  return (
    <ul className="flex flex-wrap gap-3">
      {links.map((socialLink) => {
        const Icon = SOCIAL_ICONS[socialLink.icon];
        return (
          <li key={socialLink.label}>
            <Link
              href={socialLink.href}
              target="_blank"
              rel="noopener noreferrer"
              prefetch={
                socialLink.href.startsWith("http") ||
                socialLink.href.endsWith(".pdf")
                  ? false
                  : undefined
              }
              className="inline-flex items-center gap-2 rounded-full bg-main px-4 py-2 text-sm text-white transition-colors duration-200 hover:bg-main/80 md:text-base"
              aria-label={`${socialLink.label} - ${t.a11y.opensInNewWindow}`}
            >
              <Icon className="h-5 w-5" />
              <span>{socialLink.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
