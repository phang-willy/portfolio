import {
  ContactPage,
  buildContactMetadata,
} from "@/features/contact/contact-page";

export const metadata = buildContactMetadata("fr");

export default function Page() {
  return <ContactPage locale="fr" />;
}
