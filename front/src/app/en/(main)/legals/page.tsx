import { LegalsPage, buildLegalsMetadata } from "@/features/legals/legals-page";

export const metadata = buildLegalsMetadata("en");

export default function Page() {
  return <LegalsPage locale="en" />;
}
