
"use server";

import { revalidatePath } from "next/cache";
import { getOwner } from "@/lib/owner";

type SaveResult = {
  success: boolean;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function refreshContentPages() {
  revalidatePath("/");
  revalidatePath("/admin/content");
  revalidatePath("/admin");
}

export async function saveBusinessInfo(
  formData: FormData,
): Promise<SaveResult> {
  const name = getText(formData, "name");
  const tagline = getText(formData, "tagline");
  const phone = getText(formData, "phone");
  const email = getText(formData, "email");
  const hours = getText(formData, "hours");
  const serviceLocationNote = getText(
    formData,
    "service_location_note",
  );
  const instagramUrl = getText(formData, "instagram_url");
  const serviceAreasText = getText(formData, "service_areas");

  if (
    !name ||
    name.length > 150 ||
    tagline.length > 200 ||
    phone.length > 30 ||
    email.length > 254 ||
    hours.length > 300 ||
    serviceLocationNote.length > 300 ||
    instagramUrl.length > 500
  ) {
    return {
      success: false,
      message: "Please check the business information fields.",
    };
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    return {
      success: false,
      message: "Please enter a valid email address.",
    };
  }

  if (
    instagramUrl &&
    !/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._/]+\/?$/i.test(
      instagramUrl,
    )
  ) {
    return {
      success: false,
      message:
        "Please enter a valid Instagram URL beginning with https://.",
    };
  }

  const serviceAreas = serviceAreasText
    .split(/\r?\n/)
    .map((area) => area.trim())
    .filter(Boolean);

  if (serviceAreas.some((area) => area.length > 100)) {
    return {
      success: false,
      message: "Each service area must be 100 characters or fewer.",
    };
  }

  if (serviceAreas.length > 30) {
    return {
      success: false,
      message: "Please enter no more than 30 service areas.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to edit website content.",
    };
  }

  const { data, error } = await owner.supabase
    .from("business_info")
    .update({
      name,
      tagline,
      phone,
      email,
      hours,
      service_location_note: serviceLocationNote,
      instagram_url: instagramUrl,
      service_areas: serviceAreas,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Business information update failed:", error.message);

    return {
      success: false,
      message:
        "Could not save business information. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message:
        "Business information was not found or the update was not permitted.",
    };
  }

  refreshContentPages();

  return {
    success: true,
    message: "Business information saved successfully.",
  };
}

export async function savePageText(
  formData: FormData,
): Promise<SaveResult> {
  const page = getText(formData, "page");
  const section = getText(formData, "section");
  const body = getText(formData, "body");

  const validPage =
    page === "home" || page === "about";

  const validSection =
    (page === "home" && section === "intro") ||
    (page === "about" &&
      (section === "story" || section === "values"));

  if (
    !validPage ||
    !validSection ||
    body.length > 5000
  ) {
    return {
      success: false,
      message: "Please check the page content and try again.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to edit website content.",
    };
  }

  const { error } = await owner.supabase
    .from("page_content")
    .upsert(
      {
        page,
        section,
        body,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "page,section",
      },
    );

  if (error) {
    console.error("Page content update failed:", error.message);

    return {
      success: false,
      message: "Could not save page content. Please try again.",
    };
  }

  refreshContentPages();

  return {
    success: true,
    message: "Page content saved successfully.",
  };
}

// ---------------------------------------------------------------------
// Services (FR-05.1): add, edit, reorder and hide.
// ---------------------------------------------------------------------

// The cleaning questions in the inquiry form are tied to this service's
// name, so its name cannot be changed from the portal.
const LOCKED_NAME_KEY = "cleaning";

// Choices the inquiry form always offers, so a service cannot use them.
const RESERVED_NAMES = ["general inquiry", "other"];

type ServiceRow = {
  id: string;
  name: string;
  service_key: string | null;
  sort_order: number;
  is_active: boolean;
};

function checkServiceText(name: string, description: string): string | null {
  if (!name || name.length > 100) {
    return "Please enter a service name of 100 characters or fewer.";
  }
  if (RESERVED_NAMES.includes(name.toLowerCase())) {
    return `"${name}" is already a choice on the inquiry form. Please use a different name.`;
  }
  if (!description || description.length > 1000) {
    return "Please enter a service description of 1,000 characters or fewer.";
  }
  return null;
}

type OwnerSupabase = Awaited<ReturnType<typeof getOwner>>["supabase"];

type LoadedServices =
  | { error: string }
  | { supabase: OwnerSupabase; services: ServiceRow[] };

// Every service, in website order. Only the owner may continue.
async function loadServicesForOwner(): Promise<LoadedServices> {
  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return { error: "You are not authorized to edit website content." };
  }

  const { data, error } = await owner.supabase
    .from("services")
    .select("id, name, service_key, sort_order, is_active")
    .order("sort_order")
    .order("created_at");

  if (error || !data) {
    console.error("Service lookup failed:", error?.message);
    return { error: "Could not load services. Please try again." };
  }

  return { supabase: owner.supabase, services: data as ServiceRow[] };
}

function nameTaken(services: ServiceRow[], name: string, exceptId?: string) {
  return services.some(
    (service) =>
      service.id !== exceptId &&
      service.name.trim().toLowerCase() === name.toLowerCase(),
  );
}

// "Window Washing" -> "window-washing", made unique among the services.
function makeServiceKey(name: string, services: ServiceRow[]) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "service";

  let key = base;
  let count = 2;
  while (services.some((service) => service.service_key === key)) {
    key = `${base}-${count}`;
    count += 1;
  }
  return key;
}

export async function saveService(
  formData: FormData,
): Promise<SaveResult> {
  const id = getText(formData, "id");
  const description = getText(formData, "description");

  if (!UUID_PATTERN.test(id)) {
    return { success: false, message: "Service not found." };
  }

  const loaded = await loadServicesForOwner();
  if ("error" in loaded) {
    return { success: false, message: loaded.error };
  }

  const current = loaded.services.find((service) => service.id === id);
  if (!current) {
    return { success: false, message: "Service not found." };
  }

  const name =
    current.service_key === LOCKED_NAME_KEY
      ? current.name
      : getText(formData, "name");

  const problem = checkServiceText(name, description);
  if (problem) {
    return { success: false, message: problem };
  }

  if (nameTaken(loaded.services, name, id)) {
    return {
      success: false,
      message: "Another service already has that name.",
    };
  }

  const { error } = await loaded.supabase
    .from("services")
    .update({
      name,
      description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("Service update failed:", error.message);
    return {
      success: false,
      message: "Could not save the service. Please try again.",
    };
  }

  refreshContentPages();

  return { success: true, message: "Service saved successfully." };
}

export async function addService(
  formData: FormData,
): Promise<SaveResult> {
  const name = getText(formData, "name");
  const description = getText(formData, "description");

  const problem = checkServiceText(name, description);
  if (problem) {
    return { success: false, message: problem };
  }

  const loaded = await loadServicesForOwner();
  if ("error" in loaded) {
    return { success: false, message: loaded.error };
  }

  if (nameTaken(loaded.services, name)) {
    return {
      success: false,
      message: "A service with that name already exists.",
    };
  }

  const lastOrder = loaded.services.reduce(
    (highest, service) => Math.max(highest, service.sort_order),
    0,
  );

  const { error } = await loaded.supabase.from("services").insert({
    name,
    description,
    service_key: makeServiceKey(name, loaded.services),
    sort_order: lastOrder + 1,
    is_active: true,
  });

  if (error) {
    console.error("Service insert failed:", error.message);
    return {
      success: false,
      message: "Could not add the service. Please try again.",
    };
  }

  refreshContentPages();

  return {
    success: true,
    message: `"${name}" was added to the website.`,
  };
}

export async function moveService(
  formData: FormData,
): Promise<SaveResult> {
  const id = getText(formData, "id");
  const direction = getText(formData, "direction");

  if (!UUID_PATTERN.test(id) || (direction !== "up" && direction !== "down")) {
    return { success: false, message: "Service not found." };
  }

  const loaded = await loadServicesForOwner();
  if ("error" in loaded) {
    return { success: false, message: loaded.error };
  }

  const order = [...loaded.services];
  const from = order.findIndex((service) => service.id === id);
  const to = direction === "up" ? from - 1 : from + 1;

  if (from === -1 || to < 0 || to >= order.length) {
    return { success: true, message: "" };
  }

  [order[from], order[to]] = [order[to], order[from]];

  // Number the list 1, 2, 3... and save only the rows whose number changed.
  const changes = order
    .map((service, index) => ({ service, sortOrder: index + 1 }))
    .filter(({ service, sortOrder }) => service.sort_order !== sortOrder);

  for (const { service, sortOrder } of changes) {
    const { error } = await loaded.supabase
      .from("services")
      .update({ sort_order: sortOrder })
      .eq("id", service.id);

    if (error) {
      console.error("Service reorder failed:", error.message);
      return {
        success: false,
        message: "Could not change the order. Please try again.",
      };
    }
  }

  refreshContentPages();

  return { success: true, message: "Order saved." };
}

export async function setServiceVisibility(
  formData: FormData,
): Promise<SaveResult> {
  const id = getText(formData, "id");
  const show = getText(formData, "show") === "true";

  if (!UUID_PATTERN.test(id)) {
    return { success: false, message: "Service not found." };
  }

  const loaded = await loadServicesForOwner();
  if ("error" in loaded) {
    return { success: false, message: loaded.error };
  }

  const visible = loaded.services.filter((service) => service.is_active);
  if (!show && visible.length === 1 && visible[0].id === id) {
    return {
      success: false,
      message: "At least one service must stay on the website.",
    };
  }

  const { error } = await loaded.supabase
    .from("services")
    .update({ is_active: show, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("Service visibility update failed:", error.message);
    return {
      success: false,
      message: "Could not update the service. Please try again.",
    };
  }

  refreshContentPages();

  return {
    success: true,
    message: show
      ? "The service is back on the website."
      : "The service is hidden from the website.",
  };
}
