import { PageIntro } from "@/components/ui/page-intro";
import { ProjectsPageGrid } from "@/features/projects/components/projects-page-grid";
import type { AppLocale } from "@/features/i18n/config/locales";
import { getDictionary } from "@/features/i18n/dictionaries/get-dictionary";
import { projectRecordForLocale } from "@/features/i18n/lib/localized-site-data";
import { localizedAlternates } from "@/features/i18n/lib/localized-alternates";
import { openGraphLocaleFields } from "@/features/i18n/lib/opengraph-locale";
import { appName } from "@/lib/app-name";
import { getProjectsByUpdatedAtDesc } from "@/lib/projects";
import type { Metadata } from "next";
import { connection } from "next/server";

export function buildProjectsListMetadata(locale: AppLocale): Metadata {
  const d = getDictionary(locale);
  return {
    title: `${appName} - ${d.project.metaTitle}`,
    description: `${appName} - ${d.project.metaDescription}`,
    alternates: localizedAlternates("/projects", locale),
    openGraph: {
      title: `${appName} - ${d.project.metaTitle}`,
      description: `${appName} - ${d.project.metaDescription}`,
      ...openGraphLocaleFields(locale),
    },
  };
}

export async function ProjectsListPage({ locale }: { locale: AppLocale }) {
  await connection();
  const projects = (await getProjectsByUpdatedAtDesc()).map((project) =>
    projectRecordForLocale(project, locale),
  );
  const d = getDictionary(locale);

  return (
    <section
      className="container mx-auto flex flex-col gap-12 overflow-x-clip px-4 py-16 md:py-24"
      aria-labelledby="projects-page-title"
    >
      <PageIntro
        kicker={d.project.badge}
        title={d.project.page.title}
        titleId="projects-page-title"
        intro={d.project.page.intro}
      />
      {projects.length === 0 ? (
        <p className="text-lg leading-8 text-black/60 dark:text-white/60">
          {d.project.empty}
        </p>
      ) : (
        <ProjectsPageGrid projects={projects} locale={locale} />
      )}
    </section>
  );
}
