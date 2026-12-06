
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteReview, updateReview } from "./actions";

type ReviewStatus = "pending" | "published" | "rejected";

type Props = {
  reviewId: string;
  initialStatus: ReviewStatus;
  initialResponse: string;
};

export function ReviewEditor({
  reviewId,
  initialStatus,
  initialResponse,
}: Props) {
  const router = useRouter();

  const [status, setStatus] = useState(initialStatus);
  const [response, setResponse] = useState(initialResponse);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setMessage("");

    startTransition(async () => {
      try {
        const result = await updateReview(
          reviewId,
          status,
          response,
        );

        setMessage(result.message);

        if (result.success) {
          router.refresh();
        }
      } catch {
        setMessage("Could not save your changes. Please try again.");
      }
    });
  }

  function handleDelete() {
    const confirmed = window.confirm(
      "Delete this review? This cannot be undone."
    );

    if (!confirmed) return;

    setMessage("");

    startTransition(async () => {
      try {
        const result = await deleteReview(reviewId);

        setMessage(result.message);

        if (result.success) {
          router.refresh();
        }
      } catch {
        setMessage("Could not delete the review. Please try again.");
      }
    });
  }

  return (
    <div className="mt-4 space-y-3 rounded border border-gray-200 p-3">
      <div>
        <label
          htmlFor={`review-status-${reviewId}`}
          className="mb-1 block text-sm font-medium"
        >
          Review status
        </label>

        <select
          id={`review-status-${reviewId}`}
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as ReviewStatus)
          }
          disabled={isPending}
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="pending">Pending approval</option>
          <option value="published">Approved (shown on site)</option>
          <option value="rejected">Rejected (hidden)</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={`review-response-${reviewId}`}
          className="mb-1 block text-sm font-medium"
        >
          Owner response
        </label>

        <textarea
          id={`review-response-${reviewId}`}
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          maxLength={2000}
          rows={3}
          disabled={isPending}
          placeholder="Write a response to this customer..."
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />

        <p className="mt-1 text-xs text-gray-500">
          {response.length}/2000 characters
        </p>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={isPending}
        className="rounded bg-[#70438f] px-4 py-2 text-sm font-medium text-white hover:bg-[#5a3574] disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save changes"}
      </button>

      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="ml-3 rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        Delete
      </button>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="text-sm"
        >
          {message}
        </p>
      )}
    </div>
  );
}
