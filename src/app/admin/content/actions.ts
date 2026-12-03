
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

export async function saveServiceDescription(
  formData: FormData,
): Promise<SaveResult> {
  const id = getText(formData, "id");
  const description = getText(formData, "description");

  if (
    !UUID_PATTERN.test(id) ||
    !description ||
    description.length > 1000
  ) {
    return {
      success: false,
      message:
        "Please enter a service description of 1,000 characters or fewer.",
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
    .from("services")
    .update({
      description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Service description update failed:", error.message);

    return {
      success: false,
      message:
        "Could not save the service description. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Service not found or update not permitted.",
    };
  }

  refreshContentPages();

  return {
    success: true,
    message: "Service description saved successfully.",
  };
}
