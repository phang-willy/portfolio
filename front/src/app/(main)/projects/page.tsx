import {
  ProjectsListPage,
  buildProjectsListMetadata,
} from "@/features/projects/projects-list-page";

export const metadata = buildProjectsListMetadata("fr");

export const dynamic = "force-dynamic";

export default function Page() {
  return <ProjectsListPage locale="fr" />;
}
