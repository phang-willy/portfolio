import {
  ContactPage,
  buildContactMetadata,
} from "@/features/contact/contact-page";

export const metadata = buildContactMetadata("en");

export default function Page() {
  return <ContactPage locale="en" />;
}
