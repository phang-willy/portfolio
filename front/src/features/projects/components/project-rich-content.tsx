"use client";

import { useMemo } from "react";
import { Reveal } from "@/features/animations/components/reveal";
import { richTextSections } from "@/lib/rich-text";

const RICH_TEXT_CLASS = [
  "max-w-3xl text-lg leading-8 text-black/70 dark:text-white/70",
  "[&_p]:my-4 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0",
  "[&_h1]:mt-0 [&_h1]:mb-4 [&_h1]:font-oswald [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:uppercase [&_h1]:leading-tight [&_h1]:text-black dark:[&_h1]:text-white md:[&_h1]:text-4xl",
  "[&_h2]:mt-0 [&_h2]:mb-4 [&_h2]:font-oswald [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:leading-tight [&_h2]:text-black dark:[&_h2]:text-white",
  "[&_h3]:mt-0 [&_h3]:mb-4 [&_h3]:font-oswald [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:uppercase [&_h3]:leading-tight [&_h3]:text-black dark:[&_h3]:text-white",
  "[&_h4]:mt-0 [&_h4]:mb-3 [&_h4]:font-oswald [&_h4]:text-xl [&_h4]:font-semibold [&_h4]:uppercase [&_h4]:leading-tight [&_h4]:text-black dark:[&_h4]:text-white",
  "[&_h5]:mt-0 [&_h5]:mb-3 [&_h5]:text-lg [&_h5]:font-semibold [&_h5]:leading-tight [&_h5]:text-black dark:[&_h5]:text-white",
  "[&_h6]:mt-0 [&_h6]:mb-3 [&_h6]:text-base [&_h6]:font-semibold [&_h6]:leading-tight [&_h6]:text-black dark:[&_h6]:text-white",
  "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6",
  "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6",
  "[&_li_p]:my-0",
  "[&_strong]:font-semibold [&_strong]:text-black dark:[&_strong]:text-white",
  "[&_b]:font-semibold [&_b]:text-black dark:[&_b]:text-white",
  "[&_a]:text-main [&_a]:underline [&_a]:underline-offset-2",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-main [&_blockquote]:pl-4",
  "[&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.95em] dark:[&_code]:bg-white/10",
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-black/5 [&_pre]:p-4 dark:[&_pre]:bg-white/10",
  "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
].join(" ");

type ProjectRichContentProps = {
  html: string;
};

export function ProjectRichContent({ html }: ProjectRichContentProps) {
  const sections = useMemo(() => richTextSections(html), [html]);

  if (sections.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-10" id="project-detail-content">
      {sections.map((section, index) => (
        <Reveal
          key={index}
          as="section"
          delay={0.06}
          className={
            index > 0
              ? "border-t border-black/10 pt-8 dark:border-white/10"
              : undefined
          }
        >
          <div
            className={RICH_TEXT_CLASS}
            dangerouslySetInnerHTML={{ __html: section }}
          />
        </Reveal>
      ))}
    </div>
  );
}
