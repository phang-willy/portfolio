import { LegalsPage, buildLegalsMetadata } from "@/features/legals/legals-page";

export const metadata = buildLegalsMetadata("fr");

export default function Page() {
  return <LegalsPage locale="fr" />;
}
