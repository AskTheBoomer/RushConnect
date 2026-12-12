
"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  submitInquiry,
  type InquiryField,
  type InquiryState,
} from "@/app/actions";
import {
  CLEANING_SERVICE,
  CLEANING_TYPES,
  FREQUENCIES,
  SQUARE_FEET_MAX,
  SQUARE_FEET_MIN,
} from "@/lib/inquiry-options";
import TurnstileWidget from "./turnstile-widget";

const initialState: InquiryState = {
  success: false,
  message: "",
};

const invalidBorder = "border-red-400 focus:border-red-500";

const primaryButtonClasses =
  "inline-flex w-full items-center justify-center rounded-full bg-[#a87bc7] px-7 py-4 text-sm font-semibold text-[#1d1b22] transition-colors hover:bg-[#9869b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70438f] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

// Fields on step 1. If the server reports a problem with one of these,
// the form goes back to step 1 so the customer can see it.
const STEP_ONE_FIELDS: InquiryField[] = [
  "service",
  "square_feet",
  "cleaning_type",
  "frequency",
  "location",
  "message",
];

// Used until the saved services load, or if they cannot be loaded.
export const DEFAULT_INQUIRY_SERVICES = [
  CLEANING_SERVICE,
  "Organization",
  "Laundry and Ironing",
  "Packing & Unpacking",
];

type ContactSectionProps = {
  // Visible services from the Admin Portal, in website order (FR-05.1).
  services?: string[];
};

export default function ContactSection({
  services = DEFAULT_INQUIRY_SERVICES,
}: ContactSectionProps) {
  const [state, formAction, isPending] = useActionState(
    submitInquiry,
    initialState
  );

  const [step, setStep] = useState<1 | 2>(1);

  // The chosen service decides whether the cleaning questions show.
  const [service, setService] = useState("");
  const stepOneRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // Set when the customer presses Next or Back, so focus only moves then
  // (never on first page load).
  const stepChanged = useRef(false);

  // When a submission comes back, pick the step and service to show.
  const [handledState, setHandledState] = useState(state);

  if (state !== handledState) {
    setHandledState(state);

    if (state.success) {
      setStep(1);
      setService("");
    } else {
      setService(state.values?.service ?? "");

      if (STEP_ONE_FIELDS.some((field) => state.errors?.[field])) {
        setStep(1);
      }
    }
  }

  useEffect(() => {
    if (!stepChanged.current) return;

    stepChanged.current = false;

    if (step === 2) nameRef.current?.focus();
    else document.getElementById("service")?.focus();
  }, [step]);

  // Check step 1 in the browser before moving on, one field at a time,
  // so the customer sees the first problem right away.
  function goToStepTwo() {
    const fields = stepOneRef.current?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input, select, textarea");

    for (const field of fields ?? []) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return;
      }
    }

    stepChanged.current = true;
    setStep(2);
  }

  function goToStepOne() {
    stepChanged.current = true;
    setStep(1);
  }

  // Enter in a step 1 box goes to the next step instead of submitting.
  function onStepOneKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.key === "Enter" &&
      event.target instanceof HTMLElement &&
      event.target.tagName !== "TEXTAREA"
    ) {
      event.preventDefault();
      goToStepTwo();
    }
  }

  const inputClasses =
    "w-full rounded-xl border border-[#ddd5e5] bg-white px-4 py-3.5 text-sm text-[#1d1b22] placeholder:text-[#77717e] transition-all duration-200 focus:border-[#70438f] focus:outline-none focus:ring-2 focus:ring-[#a87bc7]/20 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClasses =
    "mb-2 block text-sm font-medium text-[#1d1b22]";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#f3edf8] py-24 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12">

        {/* Contact Introduction */}
        <div className="flex flex-col justify-center">

          {/* Teal heading accents */}
          <div className="mb-5 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#9dd3cb]"
            />

            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#326b63]">
              Get in Touch
            </p>

            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#9dd3cb]"
            />
          </div>

          {/* Main headline */}
          <h2
            id="contact-heading"
            className="max-w-lg font-display text-3xl font-medium leading-tight tracking-tight text-[#1d1b22] sm:text-4xl lg:text-5xl"
          >
            Let&apos;s make life
            <span className="mt-1 block italic text-[#70438f]">
              a little easier.
            </span>
          </h2>

          {/* Introduction */}
          <p className="mt-7 max-w-lg text-base leading-8 text-[#5f5a66]">
            Whether you need a fresh start, a more organized space, or an extra
            helping hand, I&apos;m here to help.
          </p>

          <p className="mt-4 max-w-lg text-base leading-8 text-[#5f5a66]">
            Every home is different, and so are your needs.
            I offer flexible, personalized services that fit
            your lifestyle and priorities.
</p>

          {/* Assistance box */}
          <div className="mt-10 max-w-lg rounded-2xl border border-[#d2e9e4] bg-[#e4f3f0] p-6">
            <h3 className="flex items-center gap-3 font-semibold text-[#326b63]">
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>

              Not sure where to start?
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#3d3846]">
              Simply share a few details about your space and what you need help
              with. I&apos;ll be happy to guide you.
            </p>
          </div>
        </div>

        {/* Contact Form: two steps (#57). Step 1 asks about the job, step 2
            asks for contact details. Both steps are one form, so nothing is
            saved until Submit. */}
        <div className="rounded-[2rem] border border-[#e9e4ee] bg-white p-6 shadow-[0_6px_20px_rgba(29,27,34,0.08)] sm:p-9">

          <h3 className="text-xl font-semibold text-[#1d1b22]">
            Send me a message
          </h3>

          {/* Step indicator */}
          <div
            id="inquiry-step"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm"
            aria-live="polite"
          >
            <span className="font-semibold text-[#70438f]">
              Step {step} of 2
            </span>

            <span className="text-[#5f5a66]">
              {step === 1
                ? "About your request"
                : "Your contact information"}
            </span>
          </div>

          {/* Progress bar */}
          <div
            aria-hidden="true"
            className="mb-3 mt-3 flex gap-2"
          >
            <div className="h-1.5 flex-1 rounded-full bg-[#a87bc7]" />

            <div
              className={`h-1.5 flex-1 rounded-full ${
                step === 2
                  ? "bg-[#a87bc7]"
                  : "bg-[#e9e4ee]"
              }`}
            />
          </div>

          <p className="mt-1 text-sm leading-6 text-[#5f5a66]">
            Fields marked with * are required.
          </p>

          <form
            action={formAction}
            aria-busy={isPending}
            aria-describedby="inquiry-step"
            className="mt-8 space-y-5"
          >

            {/* Step 1: About the job */}
            <div
              ref={stepOneRef}
              hidden={step !== 1}
              onKeyDown={onStepOneKeyDown}
              className="space-y-5"
            >

              {/* Service */}
              <div>
                <label htmlFor="service" className={labelClasses}>
                  What service do you need? *
                </label>

                <select
                  key={state.values?.service ?? "default"}
                  id="service"
                  name="service"
                  required
                  aria-invalid={state.errors?.service ? true : undefined}
                  aria-describedby={
                    state.errors?.service ? "service-error" : undefined
                  }
                  defaultValue={state.values?.service ?? ""}
                  onChange={(event) => setService(event.target.value)}
                  disabled={isPending}
                  className={`${inputClasses} cursor-pointer ${
                    state.errors?.service ? invalidBorder : ""
                  }`}
                >
                  <option value="" disabled>
                    Choose a service
                  </option>

                  {services.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}

                  <option value="General inquiry">
                    General inquiry
                  </option>

                  <option value="Other">
                    Other
                  </option>
                </select>

                <FieldError field="service" errors={state.errors} />
              </div>

              {/* Cleaning questions: only when Cleaning is chosen */}
              {service === CLEANING_SERVICE && (
                <>
                  {/* Square footage */}
                  <div>
                    <label htmlFor="square_feet" className={labelClasses}>
                      About how many square feet is the home? *
                    </label>

                    <input
                      id="square_feet"
                      name="square_feet"
                      type="number"
                      inputMode="numeric"
                      required
                      min={SQUARE_FEET_MIN}
                      max={SQUARE_FEET_MAX}
                      step={1}
                      aria-invalid={
                        state.errors?.square_feet ? true : undefined
                      }
                      aria-describedby={
                        state.errors?.square_feet
                          ? "square_feet-error"
                          : undefined
                      }
                      defaultValue={state.values?.square_feet}
                      placeholder="For example, 1500"
                      disabled={isPending}
                      className={`${inputClasses} ${
                        state.errors?.square_feet ? invalidBorder : ""
                      }`}
                    />

                    <FieldError
                      field="square_feet"
                      errors={state.errors}
                    />
                  </div>

                  {/* Cleaning type */}
                  <div>
                    <label htmlFor="cleaning_type" className={labelClasses}>
                      What type of cleaning? *
                    </label>

                    <select
                      key={`type-${state.values?.cleaning_type ?? ""}`}
                      id="cleaning_type"
                      name="cleaning_type"
                      required
                      aria-invalid={
                        state.errors?.cleaning_type ? true : undefined
                      }
                      aria-describedby={
                        state.errors?.cleaning_type
                          ? "cleaning_type-error"
                          : undefined
                      }
                      defaultValue={state.values?.cleaning_type ?? ""}
                      disabled={isPending}
                      className={`${inputClasses} cursor-pointer ${
                        state.errors?.cleaning_type ? invalidBorder : ""
                      }`}
                    >
                      <option value="" disabled>
                        Choose a type of cleaning
                      </option>

                      {CLEANING_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>

                    <FieldError
                      field="cleaning_type"
                      errors={state.errors}
                    />
                  </div>

                  {/* Service frequency */}
                  <div>
                    <label htmlFor="frequency" className={labelClasses}>
                      How often? *
                    </label>

                    <select
                      key={`frequency-${state.values?.frequency ?? ""}`}
                      id="frequency"
                      name="frequency"
                      required
                      aria-invalid={
                        state.errors?.frequency ? true : undefined
                      }
                      aria-describedby={
                        state.errors?.frequency
                          ? "frequency-error"
                          : undefined
                      }
                      defaultValue={state.values?.frequency ?? ""}
                      disabled={isPending}
                      className={`${inputClasses} cursor-pointer ${
                        state.errors?.frequency ? invalidBorder : ""
                      }`}
                    >
                      <option value="" disabled>
                        Choose how often
                      </option>

                      {FREQUENCIES.map((frequency) => (
                        <option key={frequency} value={frequency}>
                          {frequency}
                        </option>
                      ))}
                    </select>

                    <FieldError
                      field="frequency"
                      errors={state.errors}
                    />
                  </div>
                </>
              )}

              {/* Location */}
              <div>
                <label htmlFor="location" className={labelClasses}>
                  What city or ZIP code is the home in? *
                </label>

                <input
                  id="location"
                  name="location"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="address-level2"
                  aria-invalid={state.errors?.location ? true : undefined}
                  aria-describedby={
                    state.errors?.location ? "location-error" : undefined
                  }
                  defaultValue={state.values?.location}
                  placeholder="City or ZIP code"
                  disabled={isPending}
                  className={`${inputClasses} ${
                    state.errors?.location ? invalidBorder : ""
                  }`}
                />

                <FieldError field="location" errors={state.errors} />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className={labelClasses}>
                  Describe your request *
                </label>

                <textarea
                  id="message"
                  name="message"
                  aria-invalid={state.errors?.message ? true : undefined}
                  aria-describedby={
                    state.errors?.message ? "message-error" : undefined
                  }
                  required
                  minLength={1}
                  maxLength={5000}
                  rows={4}
                  defaultValue={state.values?.message}
                  placeholder="Share a few details about your needs, priorities, or preferred timing."
                  disabled={isPending}
                  className={`${inputClasses} resize-y ${
                    state.errors?.message ? invalidBorder : ""
                  }`}
                />

                <FieldError field="message" errors={state.errors} />
              </div>
            </div>

            {/* Step 2: Contact information */}
            <div hidden={step !== 2} className="space-y-5">

              {/* Full Name */}
              <div>
                <label htmlFor="name" className={labelClasses}>
                  Full name *
                </label>

                <input
                  ref={nameRef}
                  id="name"
                  name="name"
                  aria-invalid={state.errors?.name ? true : undefined}
                  aria-describedby={
                    state.errors?.name ? "name-error" : undefined
                  }
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  defaultValue={state.values?.name}
                  placeholder="Enter your full name"
                  disabled={isPending}
                  className={`${inputClasses} ${
                    state.errors?.name ? invalidBorder : ""
                  }`}
                />

                <FieldError field="name" errors={state.errors} />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className={labelClasses}>
                  Email address *
                </label>

                <input
                  id="email"
                  name="email"
                  aria-invalid={state.errors?.email ? true : undefined}
                  aria-describedby={
                    state.errors?.email ? "email-error" : undefined
                  }
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  defaultValue={state.values?.email}
                  placeholder="you@example.com"
                  disabled={isPending}
                  className={`${inputClasses} ${
                    state.errors?.email ? invalidBorder : ""
                  }`}
                />

                <FieldError field="email" errors={state.errors} />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className={labelClasses}>
                  Phone number
                  <span className="ml-1 font-normal text-[#77717e]">
                    (optional)
                  </span>
                </label>

                <input
                  id="phone"
                  name="phone"
                  aria-invalid={state.errors?.phone ? true : undefined}
                  aria-describedby={
                    state.errors?.phone ? "phone-error" : undefined
                  }
                  type="tel"
                  maxLength={30}
                  autoComplete="tel"
                  defaultValue={state.values?.phone}
                  placeholder="Enter your phone number"
                  disabled={isPending}
                  className={`${inputClasses} ${
                    state.errors?.phone ? invalidBorder : ""
                  }`}
                />

                <FieldError field="phone" errors={state.errors} />
              </div>

              {/* Cloudflare Turnstile Protection */}
              {step === 2 && <TurnstileWidget resetKey={state} />}
            </div>

            {/* Submission Feedback */}
            {state.message && (
              <div
                role={state.success ? "status" : "alert"}
                aria-live="polite"
                className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
                  state.success
                    ? "border-green-200 bg-green-50 text-green-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {state.message}
              </div>
            )}

            {/* Navigation and submission buttons */}
            {step === 1 ? (
              <button
                type="button"
                onClick={goToStepTwo}
                disabled={isPending}
                className={primaryButtonClasses}
              >
                Next

                <span aria-hidden="true" className="ml-3">
                  →
                </span>
              </button>
            ) : (
              <div className="flex flex-col-reverse gap-3 sm:flex-row">

                {/* Back button */}
                <button
                  type="button"
                  onClick={goToStepOne}
                  disabled={isPending}
                  className="inline-flex items-center justify-center rounded-full border border-[#ddd5e5] bg-white px-7 py-4 text-sm font-semibold text-[#1d1b22] transition-colors hover:bg-[#f3edf8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70438f] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span aria-hidden="true" className="mr-3">
                    ←
                  </span>

                  Back
                </button>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isPending}
                  className={`${primaryButtonClasses} sm:flex-1`}
                >
                  {isPending ? "Sending..." : "Submit"}

                  {!isPending && (
                    <span aria-hidden="true" className="ml-3">
                      →
                    </span>
                  )}
                </button>
              </div>
            )}

            {/* Privacy Notice */}
            <p className="flex items-center justify-center gap-2 text-center text-xs leading-5 text-[#5f5a66]">
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect
                  x="4"
                  y="11"
                  width="16"
                  height="10"
                  rx="2"
                />

                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>

              Your information will be used to respond to your inquiry.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

function FieldError({
  field,
  errors,
}: {
  field: InquiryField;
  errors: InquiryState["errors"];
}) {
  const message = errors?.[field];

  if (!message) return null;

  return (
    <p
      id={`${field}-error`}
      className="mt-2 text-sm text-red-700"
    >
      {message}
    </p>
  );
}
