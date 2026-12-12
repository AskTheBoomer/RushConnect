"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitReview, type ReviewState } from "@/app/actions";
import TurnstileWidget from "./turnstile-widget";

const initialState: ReviewState = { success: false, message: "" };

const inputClasses =
  "w-full rounded-xl border border-[#ddd5e5] bg-white px-4 py-3.5 text-sm text-[#1d1b22] placeholder:text-[#77717e] transition-all duration-200 focus:border-[#70438f] focus:outline-none focus:ring-2 focus:ring-[#a87bc7]/20 disabled:cursor-not-allowed disabled:opacity-60";

const labelClasses = "mb-2 block text-sm font-medium text-[#1d1b22]";

const buttonClasses =
  "inline-flex items-center justify-center gap-3 rounded-full bg-[#70438f] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#5a3574] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export default function ReviewForm({ services }: { services: string[] }) {
  const [state, formAction, isPending] = useActionState(
    submitReview,
    initialState,
  );
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);

  // Keep keyboard and screen-reader users in place when the form opens or
  // closes: focus the form heading on open, the button again on close.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const hasToggled = useRef(false);

  useEffect(() => {
    if (!hasToggled.current) return;
    if (open) headingRef.current?.focus();
    else openButtonRef.current?.focus();
  }, [open]);

  function toggle(next: boolean) {
    hasToggled.current = true;
    setOpen(next);
  }

  // Clear the stars after a successful submission.
  const [handledState, setHandledState] = useState(state);

  if (state !== handledState) {
    setHandledState(state);
    if (state.success) setRating(0);
  }

  // Remember which result the visitor closed, so "Leave a review" opens a
  // fresh form instead of the same thank-you message again.
  const [closedState, setClosedState] = useState<ReviewState | null>(null);
  const showThanks = state.success && state !== closedState;

  const errors = state.errors ?? {};
  const values = state.success ? {} : (state.values ?? {});

  if (!open) {
    return (
      <div className="mt-10 text-center">
        {showThanks && (
          <p
            role="status"
            className="mx-auto mb-5 max-w-xl rounded-xl border border-[#9dd3cb] bg-[#e4f3f0] px-5 py-4 text-sm text-[#1d1b22]"
          >
            {state.message}
          </p>
        )}

        <button
          ref={openButtonRef}
          type="button"
          onClick={() => toggle(true)}
          className={buttonClasses}
        >
          Leave a review
          <span aria-hidden="true">→</span>
        </button>
      </div>
    );
  }

  if (showThanks) {
    return (
      <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#9dd3cb] bg-white px-6 py-8 text-center shadow-sm">
        <p role="status" className="text-base text-[#1d1b22]">
          {state.message}
        </p>
        <button
          type="button"
          onClick={() => {
            setClosedState(state);
            toggle(false);
          }}
          className="mt-5 text-sm font-semibold text-[#70438f] underline-offset-4 hover:underline"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      aria-labelledby="review-form-heading"
      className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#ead9d7] bg-white p-6 text-left shadow-[0_6px_20px_rgba(29,27,34,0.08)] sm:p-8"
      noValidate
    >
      <h3
        ref={headingRef}
        tabIndex={-1}
        id="review-form-heading"
        className="font-display text-2xl font-medium text-[#1d1b22] focus:outline-none"
      >
        Share your experience
      </h3>
      <p className="mt-2 text-sm text-[#5f5a66]">
        Reviews are posted once they have been approved. Fields marked with *
        are required.
      </p>

      {state.message && !state.success && (
        <p role="alert" className="mt-5 text-sm text-[#b42318]">
          {state.message}
        </p>
      )}

      <div className="mt-6 space-y-5">
        {/* Star rating */}
        <fieldset
          aria-describedby={errors.rating ? "review-rating-error" : undefined}
        >
          <legend className={labelClasses}>Rating *</legend>
          {/* React clears the radio buttons after each submit, but the
              stars on screen come from `rating`. Send `rating` itself so
              the stars shown are always the rating submitted. */}
          <input type="hidden" name="rating" value={rating || ""} />
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <label
                key={value}
                className="cursor-pointer text-3xl leading-none text-[#9dd3cb] has-[:focus-visible]:rounded has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#70438f]"
              >
                <input
                  type="radio"
                  name="rating-choice"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className="sr-only"
                  disabled={isPending}
                />
                <span aria-hidden="true">
                  {value <= rating ? "★" : "☆"}
                </span>
                <span className="sr-only">
                  {value} star{value === 1 ? "" : "s"}
                </span>
              </label>
            ))}
          </div>
          {errors.rating && (
            <p id="review-rating-error" className="mt-2 text-sm text-[#b42318]">
              {errors.rating}
            </p>
          )}
        </fieldset>

        <div>
          <label htmlFor="review-name" className={labelClasses}>
            Your name *
          </label>
          <input
            id="review-name"
            name="name"
            type="text"
            maxLength={100}
            autoComplete="name"
            placeholder="First name and last initial is fine"
            defaultValue={values.name ?? ""}
            disabled={isPending}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "review-name-error" : undefined}
            className={inputClasses}
          />
          {errors.name && (
            <p id="review-name-error" className="mt-2 text-sm text-[#b42318]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="review-service" className={labelClasses}>
            Service received
          </label>
          <select
            key={values.service ?? ""}
            id="review-service"
            name="service"
            defaultValue={values.service ?? ""}
            disabled={isPending}
            aria-invalid={Boolean(errors.service)}
            aria-describedby={errors.service ? "review-service-error" : undefined}
            className={inputClasses}
          >
            <option value="">Choose a service (optional)</option>
            {services.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
          {errors.service && (
            <p id="review-service-error" className="mt-2 text-sm text-[#b42318]">
              {errors.service}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="review-comment" className={labelClasses}>
            Your review *
          </label>
          <textarea
            id="review-comment"
            name="comment"
            rows={5}
            minLength={10}
            maxLength={2000}
            placeholder="Tell others about your experience."
            defaultValue={values.comment ?? ""}
            disabled={isPending}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={errors.comment ? "review-comment-error" : undefined}
            className={inputClasses}
          />
          {errors.comment && (
            <p id="review-comment-error" className="mt-2 text-sm text-[#b42318]">
              {errors.comment}
            </p>
          )}
        </div>

        <TurnstileWidget resetKey={state} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={isPending} className={buttonClasses}>
            {isPending ? "Sending..." : "Submit review"}
          </button>
          <button
            type="button"
            onClick={() => toggle(false)}
            disabled={isPending}
            className="rounded-full px-7 py-4 text-sm font-semibold text-[#5f5a66] hover:text-[#1d1b22]"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
