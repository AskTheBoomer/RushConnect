
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { InquiryStatus } from "@/lib/portal-types";
import { deleteInquiry, updateInquiry } from "./actions";

type Props = {
  inquiryId: string;
  initialStatus: InquiryStatus;
  initialNotes: string;
};

export function InquiryEditor({
  inquiryId,
  initialStatus,
  initialNotes,
}: Props) {
  const router = useRouter();

  const [status, setStatus] = useState(initialStatus);
  const [notes, setNotes] = useState(initialNotes);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setMessage("");

    startTransition(async () => {
      try {
        const result = await updateInquiry(
          inquiryId,
          status,
          notes,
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
      "Delete this inquiry? This cannot be undone."
    );

    if (!confirmed) return;

    setMessage("");

    startTransition(async () => {
      try {
        const result = await deleteInquiry(inquiryId);

        setMessage(result.message);

        if (result.success) {
          router.refresh();
        }
      } catch {
        setMessage("Could not delete the inquiry. Please try again.");
      }
    });
  }

  return (
    <div className="mt-4 space-y-3 rounded border border-gray-200 p-3">
      <div>
        <label
          htmlFor={`status-${inquiryId}`}
          className="mb-1 block text-sm font-medium"
        >
          Inquiry status
        </label>

        <select
          id={`status-${inquiryId}`}
          value={status}
          onChange={(event) => setStatus(event.target.value as InquiryStatus)}
          disabled={isPending}
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div>
        <label
          htmlFor={`notes-${inquiryId}`}
          className="mb-1 block text-sm font-medium"
        >
          Private notes
        </label>

        <textarea
          id={`notes-${inquiryId}`}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={5000}
          rows={3}
          disabled={isPending}
          placeholder="Add notes about this inquiry..."
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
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
