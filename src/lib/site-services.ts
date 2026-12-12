import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type SiteService = {
  service_key: string | null;
  name: string;
  description: string;
};

// Services shown on the website, in the owner's saved order, without the
// ones she hid (FR-05.1). One query per page load, shared by the Services
// section, the inquiry form and the review form. Returns null on an error.
export const getVisibleServices = cache(
  async (): Promise<SiteService[] | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select("service_key, name, description, is_active")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) {
      console.error("Unable to load services:", error?.message);
      return null;
    }

    return data
      .filter((row) => row.is_active !== false && row.name?.trim())
      .map((row) => ({
        service_key: row.service_key,
        name: (row.name as string).trim(),
        description: (row.description as string | null)?.trim() ?? "",
      }));
  },
);

