
"use server";

import { revalidatePath } from "next/cache";
import { getOwner } from "@/lib/owner";

type InquiryStatus = "new" | "contacted" | "closed";

type UpdateInquiryResult = {
  success: boolean;
  message: string;
};

const VALID_STATUSES: InquiryStatus[] = [
  "new",
  "contacted",
  "closed",
];

export async function updateInquiry(
  inquiryId: string,
  status: InquiryStatus,
  notes: string,
): Promise<UpdateInquiryResult> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(inquiryId)) {
    return {
      success: false,
      message: "Invalid inquiry ID.",
    };
  }

  if (!VALID_STATUSES.includes(status)) {
    return {
      success: false,
      message: "Invalid inquiry status.",
    };
  }

  if (typeof notes !== "string" || notes.length > 5000) {
    return {
      success: false,
      message: "Notes must be 5,000 characters or fewer.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to update inquiries.",
    };
  }

  const { data, error } = await owner.supabase
    .from("inquiries")
    .update({
      status,
      notes: notes.trim(),
    })
    .eq("id", inquiryId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Inquiry update failed:", error.message);

    return {
      success: false,
      message: "Could not save your changes. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Inquiry not found or update not permitted.",
    };
  }

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");

  return {
    success: true,
    message: "Inquiry updated successfully.",
  };
}

export async function deleteInquiry(
  inquiryId: string,
): Promise<UpdateInquiryResult> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof inquiryId !== "string" || !uuidPattern.test(inquiryId)) {
    return {
      success: false,
      message: "Invalid inquiry ID.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to delete inquiries.",
    };
  }

  const { data, error } = await owner.supabase
    .from("inquiries")
    .delete()
    .eq("id", inquiryId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Inquiry delete failed:", error.message);

    return {
      success: false,
      message: "Could not delete the inquiry. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Inquiry not found or delete not permitted.",
    };
  }

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");

  return {
    success: true,
    message: "Inquiry deleted.",
  };
}
