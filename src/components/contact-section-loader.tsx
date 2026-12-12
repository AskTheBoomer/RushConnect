import { connection } from "next/server";
import ContactSection from "@/components/contact-section";
import { getVisibleServices } from "@/lib/site-services";

// Gives the inquiry form the services currently shown on the website, so a
// service added or hidden in the Admin Portal is added to or removed from
// the "What service do you need?" list too (FR-05.1).
export default async function ContactSectionLoader() {
  await connection();

  const services = await getVisibleServices();
  const names = services?.map((service) => service.name) ?? [];

  return <ContactSection services={names.length > 0 ? names : undefined} />;
}
