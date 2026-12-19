
"use server";

import { createHash, createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sendInquiryEmail } from "@/lib/inquiry-email";
import {
  CLEANING_SERVICE,
  CLEANING_TYPES,
  FREQUENCIES,
  SQUARE_FEET_MAX,
  SQUARE_FEET_MIN,
} from "@/lib/inquiry-options";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_PATTERN } from "@/lib/validation";

export type InquiryField =
  | "service"
  | "square_feet"
  | "cleaning_type"
  | "frequency"
  | "location"
  | "message"
  | "name"
  | "email"
  | "phone";

export type InquiryState = {
  success: boolean;
  message: string;
  errors?: Partial<Record<InquiryField, string>>;
  values?: Partial<Record<InquiryField, string>>;
};

// Subjects always allowed in addition to Evelyn's services.
const GENERAL_SUBJECTS = ["General inquiry", "Other"];

const SUBMISSION_ERROR =
  "We could not submit your message right now. Please try again later.";

// Follows Activity Diagram 1:
// validate -> rate limit -> bot check -> save -> email.
export async function submitInquiry(
  _previousState: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };

  const values = {
    name: text("name"),
    email: text("email").toLowerCase(),
    phone: text("phone"),
    service: text("service") || "General inquiry",
    square_feet: text("square_feet"),
    cleaning_type: text("cleaning_type"),
    frequency: text("frequency"),
    location: text("location"),
    message: text("message"),
  };

  const isCleaning = values.service === CLEANING_SERVICE;

  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const ip = await visitorIp();

    // 1. Validate every field first. Only a submission with no field
    // errors counts toward the rate limit, so a visitor fixing a typo
    // is not locked out (UC-02).
    const errors: InquiryState["errors"] = {};

    if (!values.name) {
      errors.name = "Please enter your name.";
    } else if (values.name.length > 100) {
      errors.name = "Please keep your name under 100 characters.";
    }

    if (!values.email) {
      errors.email = "Please enter your email address.";
    } else if (
      values.email.length > 254 ||
      !EMAIL_PATTERN.test(values.email)
    ) {
      errors.email =
        "Please enter a valid email address, like name@example.com.";
    }

    if (values.phone.length > 30) {
      errors.phone = "Please keep the phone number under 30 characters.";
    }

    if (!(await isKnownSubject(supabase, values.service, true))) {
      errors.service = "Please choose one of the options in the list.";
    }

    // Cleaning-specific questions.
    const squareFeet = Number(values.square_feet);

    if (isCleaning) {
      if (!values.square_feet) {
        errors.square_feet =
          "Please enter the approximate square footage.";
      } else if (
        !Number.isInteger(squareFeet) ||
        squareFeet < SQUARE_FEET_MIN ||
        squareFeet > SQUARE_FEET_MAX
      ) {
        errors.square_feet =
          `Please enter a whole number between ${SQUARE_FEET_MIN} and ${SQUARE_FEET_MAX.toLocaleString("en-US")}.`;
      }

      if (
        !(CLEANING_TYPES as readonly string[]).includes(
          values.cleaning_type,
        )
      ) {
        errors.cleaning_type = "Please choose a type of cleaning.";
      }

      if (
        !(FREQUENCIES as readonly string[]).includes(values.frequency)
      ) {
        errors.frequency = "Please choose how often you need cleaning.";
      }
    }

    if (!values.location) {
      errors.location = "Please enter the city or ZIP code of the home.";
    } else if (values.location.length > 100) {
      errors.location =
        "Please keep the city or ZIP code under 100 characters.";
    }

    if (!values.message) {
      errors.message = "Please enter a message.";
    } else if (values.message.length > 5000) {
      errors.message = "Please keep your message under 5,000 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Please fix the highlighted fields and try again.",
        errors,
        values,
      };
    }

    // 2. Rate limit: 3 submissions per 10 minutes per visitor.
    // Fail closed if the rate-limit service fails or returns
    // an unexpected result.
    try {
      const { data: allowed, error: limitError } = await admin.rpc(
        "allow_submission",
        {
          p_kind: "inquiry",
          p_source: hashSource(ip),
        },
      );

      if (limitError) {
        console.error("Rate limit check failed:", limitError.message);

        return {
          success: false,
          message: SUBMISSION_ERROR,
          values,
        };
      }

      if (allowed === false) {
        return {
          success: false,
          message:
            "Too many requests. Please wait a few minutes and try again.",
          values,
        };
      }

      if (allowed !== true) {
        console.error("Rate limit check returned an unexpected result.");

        return {
          success: false,
          message: SUBMISSION_ERROR,
          values,
        };
      }
    } catch (error) {
      console.error("Rate limit check threw an unexpected error:", error);

      return {
        success: false,
        message: SUBMISSION_ERROR,
        values,
      };
    }

    // 3. Cloudflare Turnstile bot verification.
    // Fail closed if verification fails or throws an exception.
    let verified = false;

    try {
      verified = await verifyTurnstile(
        text("cf-turnstile-response"),
        ip,
      );
    } catch (error) {
      console.error("Turnstile verification failed unexpectedly:", error);
    }

    if (!verified) {
      return {
        success: false,
        message:
          "We couldn't verify you're a person. Please wait a moment and try again.",
        values,
      };
    }

    // 4. Save the inquiry.
    // The database sets status = New and the timestamp.
    const { error } = await admin.from("inquiries").insert({
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      service: values.service,
      square_feet: isCleaning ? squareFeet : null,
      cleaning_type: isCleaning ? values.cleaning_type : null,
      frequency: isCleaning ? values.frequency : null,
      location: values.location,
      message: values.message,
    });

    if (error) {
      console.error("Inquiry insert failed:", error.message);

      return {
        success: false,
        message: SUBMISSION_ERROR,
        values,
      };
    }

    // 5. Schedule the email after the response.
    // An email failure must never turn a saved inquiry into
    // a failed customer submission.
    try {
      after(async () => {
        try {
          await sendInquiryEmail({
            ...values,
            square_feet: isCleaning ? values.square_feet : "",
            cleaning_type: isCleaning ? values.cleaning_type : "",
            frequency: isCleaning ? values.frequency : "",
          });
        } catch (error) {
          console.error(
            "Inquiry email notification failed unexpectedly:",
            error,
          );
        }
      });
    } catch (error) {
      console.error("Could not schedule inquiry email:", error);
    }

    return {
      success: true,
      message: "Thank you! Your inquiry has been submitted successfully.",
    };
  } catch (error) {
    // Catch unexpected server-side errors without exposing
    // internal details to the customer.
    console.error("Unexpected inquiry submission error:", error);

    return {
      success: false,
      message: SUBMISSION_ERROR,
      values,
    };
  }
}

async function visitorIp() {
  const h = await headers();

  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    null
  );
}

// The rate limit stores a keyed hash of the visitor's IP, never the address.
// The key is a server-only secret, so nobody can work out an IP from the
// stored value or compute someone else's value to lock them out.
function hashSource(ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const value = ip ?? "unknown";
  return secret
    ? createHmac("sha256", secret).update(value).digest("hex")
    : createHash("sha256").update(value).digest("hex");
}

// True when the choice is a service shown on the website (FR-05.1). The
// inquiry form also offers "General inquiry" and "Other"; the review form
// does not.
async function isKnownSubject(
  supabase: Awaited<ReturnType<typeof createClient>>,
  service: string,
  allowGeneral: boolean,
) {
  if (allowGeneral && GENERAL_SUBJECTS.includes(service)) {
    return true;
  }

  try {
    const { data, error } = await supabase
      .from("services")
      .select("name, is_active");

    // Do not block customers if the service list is unavailable.
    if (error || !data) {
      console.error("Service lookup failed:", error?.message);
      return true;
    }

    return data.some(
      (row) => row.is_active !== false && row.name?.trim() === service,
    );
  } catch (error) {
    console.error("Service lookup threw an unexpected error:", error);
    return true;
  }
}

type ReviewField = "name" | "rating" | "service" | "comment";

export type ReviewState = {
  success: boolean;
  message: string;
  errors?: Partial<Record<ReviewField, string>>;
  values?: Partial<Record<ReviewField, string>>;
};

const REVIEW_ERROR =
  "We could not submit your review right now. Please try again later.";

// Same order as an inquiry: validate -> rate limit -> bot check -> save.
// Reviews are saved as pending and only appear once the owner approves them.
export async function submitReview(
  _previousState: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };

  const values = {
    name: text("name"),
    rating: text("rating"),
    service: text("service"),
    comment: text("comment"),
  };

  try {
    const supabase = await createClient();
    const admin = createAdminClient();
    const ip = await visitorIp();

    // 1. Validate every field first. Only a submission with no field
    // errors counts toward the rate limit, so a visitor fixing a typo
    // is not locked out (UC-02).
    const errors: ReviewState["errors"] = {};
    const rating = Number(values.rating);

    if (!values.name) {
      errors.name = "Please enter your name.";
    } else if (values.name.length > 100) {
      errors.name = "Please keep your name under 100 characters.";
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      errors.rating = "Please choose a rating from 1 to 5 stars.";
    }

    if (values.service && values.service.length > 100) {
      errors.service = "Please choose one of the options in the list.";
    } else if (
      values.service &&
      !(await isKnownSubject(supabase, values.service, false))
    ) {
      errors.service = "Please choose one of the options in the list.";
    }

    // Count characters the way the database does, so an emoji counts as one.
    if ([...values.comment].length < 10) {
      errors.comment = "Please write at least 10 characters.";
    } else if (values.comment.length > 2000) {
      errors.comment = "Please keep your review under 2,000 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Please fix the highlighted fields and try again.",
        errors,
        values,
      };
    }

    // 2. Rate limit: 3 reviews per 10 minutes per visitor (fail closed).
    try {
      const { data: allowed, error: limitError } = await admin.rpc(
        "allow_submission",
        {
          p_kind: "review",
          p_source: hashSource(ip),
        },
      );

      if (limitError || allowed !== true) {
        if (limitError) {
          console.error("Review rate limit check failed:", limitError.message);
        } else if (allowed !== false) {
          console.error("Review rate limit check returned an unexpected result.");
        }

        return {
          success: false,
          message:
            allowed === false
              ? "Too many reviews. Please wait a few minutes and try again."
              : REVIEW_ERROR,
          values,
        };
      }
    } catch (error) {
      console.error("Review rate limit check threw an error:", error);
      return { success: false, message: REVIEW_ERROR, values };
    }

    // 3. Cloudflare Turnstile bot verification (fail closed).
    let verified = false;

    try {
      verified = await verifyTurnstile(text("cf-turnstile-response"), ip);
    } catch (error) {
      console.error("Turnstile verification failed unexpectedly:", error);
    }

    if (!verified) {
      return {
        success: false,
        message:
          "We couldn't verify you're a person. Please wait a moment and try again.",
        values,
      };
    }

    // 4. Save as pending. The server may add reviews but not read them, so
    // the insert does not ask for the saved row back.
    const { error } = await admin.from("reviews").insert({
      name: values.name,
      rating,
      service: values.service || "Not specified",
      comment: values.comment,
      status: "pending",
    });

    if (error) {
      console.error("Review insert failed:", error.message);
      return { success: false, message: REVIEW_ERROR, values };
    }

    return {
      success: true,
      message:
        "Thank you! Your review was sent and will appear here once it has been approved.",
    };
  } catch (error) {
    console.error("Unexpected review submission error:", error);
    return { success: false, message: REVIEW_ERROR, values };
  }
}
