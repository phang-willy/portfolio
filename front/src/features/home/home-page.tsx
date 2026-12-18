import { AboutSection } from "@/features/home/components/about-section";
import { ExperiencesSection } from "@/features/home/components/experiences-section";
import { MessageSection } from "@/features/home/components/message-section";
import { PresentationSection } from "@/features/home/components/presentation-section";
import { ProjectsSection } from "@/features/home/components/projects-section";
import { ServicesSection } from "@/features/home/components/services-section";
import { StacksSection } from "@/features/home/components/stacks-section";
import type { SocialLink } from "@/components/social-links";
import type { AppLocale } from "@/features/i18n/config/locales";
import { getDictionary } from "@/features/i18n/dictionaries/get-dictionary";
import {
  experienceItemsForLocale,
  projectItemsForLocale,
  servicesForLocale,
  socialLinksForLocale,
} from "@/features/i18n/lib/localized-site-data";
import { localizedAlternates } from "@/features/i18n/lib/localized-alternates";
import { openGraphLocaleFields } from "@/features/i18n/lib/opengraph-locale";
import { appName } from "@/lib/app-name";
import { loadPublicExperiences } from "@/lib/api/experiences";
import { getGithubStats } from "@/lib/github-stats";
import { getProjectsByUpdatedAtDesc } from "@/lib/projects";
import type { Metadata } from "next";
import { connection } from "next/server";

export function buildHomeMetadata(locale: AppLocale): Metadata {
  const d = getDictionary(locale);
  return {
    title: `${appName} - ${d.meta.homeTitle}`,
    description: `${appName} - ${d.meta.homeDescription}`,
    alternates: localizedAlternates("/", locale),
    openGraph: {
      title: `${appName} - ${d.meta.homeTitle}`,
      description: `${appName} - ${d.meta.homeDescription}`,
      ...openGraphLocaleFields(locale),
    },
  };
}

export async function HomePage({ locale }: { locale: AppLocale }) {
  await connection();
  const githubStats = await getGithubStats();

  const socialLinks: Array<SocialLink> = socialLinksForLocale(locale);
  const services = servicesForLocale(locale);
  const experiences = experienceItemsForLocale(
    await loadPublicExperiences(),
    locale,
  );
  const sortedProjects = await getProjectsByUpdatedAtDesc();
  const projects = projectItemsForLocale(sortedProjects.slice(0, 4), locale);

  return (
    <>
      <PresentationSection socialLinks={socialLinks} />
      <StacksSection locale={locale} />
      <AboutSection
        contributions={githubStats?.contributionsAllTime ?? null}
        repositories={githubStats?.repositoriesAffiliated ?? null}
        currentStreak={githubStats?.currentStreakDays ?? null}
        longestStreak={githubStats?.longestStreakDays ?? null}
      />
      <ServicesSection services={services} />
      <ExperiencesSection experiences={experiences} />
      <ProjectsSection projects={projects} />
      <MessageSection />
    </>
  );
}
