import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ContactSection from "@/components/contact-section";

// Gives the inquiry form the services currently shown on the website, so a
// service added or hidden in the Admin Portal is added to or removed from
// the "What service do you need?" list too (FR-05.1).
export default async function ContactSectionLoader() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("services")
    .select("name, is_active")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load services for the inquiry form:", error.message);
  }

  const names = (data ?? [])
    .filter((row) => row.is_active !== false && row.name?.trim())
    .map((row) => (row.name as string).trim());

  return <ContactSection services={names.length > 0 ? names : undefined} />;
}
