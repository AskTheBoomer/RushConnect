
"use server";

import { revalidatePath } from "next/cache";
import { getOwner } from "@/lib/owner";

type ReviewStatus = "pending" | "published" | "rejected";

type UpdateReviewResult = {
  success: boolean;
  message: string;
};

const VALID_STATUSES: ReviewStatus[] = [
  "pending",
  "published",
  "rejected",
];

export async function updateReview(
  reviewId: string,
  status: ReviewStatus,
  ownerResponse: string,
): Promise<UpdateReviewResult> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof reviewId !== "string" || !uuidPattern.test(reviewId)) {
    return {
      success: false,
      message: "Invalid review ID.",
    };
  }

  if (!VALID_STATUSES.includes(status)) {
    return {
      success: false,
      message: "Invalid review status.",
    };
  }

  if (
    typeof ownerResponse !== "string" ||
    ownerResponse.length > 2000
  ) {
    return {
      success: false,
      message: "Responses must be 2,000 characters or fewer.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to update reviews.",
    };
  }

  const { data, error } = await owner.supabase
    .from("reviews")
    .update({
      status,
      owner_response: ownerResponse.trim() || null,
    })
    .eq("id", reviewId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Review update failed:", error.message);

    return {
      success: false,
      message: "Could not save your changes. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Review not found or update not permitted.",
    };
  }

  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
  revalidatePath("/");

  return {
    success: true,
    message: "Review updated successfully.",
  };
}

export async function deleteReview(
  reviewId: string,
): Promise<UpdateReviewResult> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof reviewId !== "string" || !uuidPattern.test(reviewId)) {
    return {
      success: false,
      message: "Invalid review ID.",
    };
  }

  const owner = await getOwner();

  if (!(await owner.isAdmin)) {
    return {
      success: false,
      message: "You are not authorized to delete reviews.",
    };
  }

  const { data, error } = await owner.supabase
    .from("reviews")
    .delete()
    .eq("id", reviewId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Review delete failed:", error.message);

    return {
      success: false,
      message: "Could not delete the review. Please try again.",
    };
  }

  if (!data) {
    return {
      success: false,
      message: "Review not found or delete not permitted.",
    };
  }

  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
  revalidatePath("/");

  return {
    success: true,
    message: "Review deleted.",
  };
}
