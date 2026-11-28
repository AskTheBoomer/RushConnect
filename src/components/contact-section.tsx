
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
  "inline-flex w-full items-center justify-center rounded-full bg-[#172b46] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#263f5e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a4824e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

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

export default function ContactSection() {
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
      if (STEP_ONE_FIELDS.some((field) => state.errors?.[field])) setStep(1);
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
    "w-full rounded-xl border border-[#e4ddd1] bg-white px-4 py-3.5 text-sm text-[#172b46] placeholder:text-[#9aa2ad] transition-all duration-200 focus:border-[#a4824e] focus:outline-none focus:ring-2 focus:ring-[#c5a46d]/20 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClasses =
    "mb-2 block text-sm font-medium text-[#172b46]";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-white py-24 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12">

        {/* Contact Introduction */}
        <div className="flex flex-col justify-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#a4824e]">
            Get in Touch
          </p>

          <h2
            id="contact-heading"
            className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-[#172b46] sm:text-4xl lg:text-5xl"
          >
            Let&apos;s start a
            <span className="block text-[#b18d55]">
              conversation.
            </span>
          </h2>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#687386]">
            Have a question or want to learn more about our cleaning
            services? Send us a message. We would be happy to hear
            from you.
          </p>

          <div className="mt-10 border-l-2 border-[#a4824e] pl-6">
            <h3 className="font-semibold text-[#172b46]">
              How can we help?
            </h3>

            <p className="mt-2 max-w-md text-sm leading-7 text-[#687386]">
              Share a few details about your inquiry, and our team
              can follow up with you.
            </p>
          </div>
        </div>

        {/* Contact Form: two steps (#57). Step 1 asks about the job, step 2
            asks for contact details. Both steps are one form, so nothing is
            saved until Submit. */}
        <div className="rounded-[2rem] border border-[#e9e4ee] bg-[#fcfbfd] p-6 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-9">
          <h3 className="text-xl font-semibold text-[#172b46]">
            Send us a message
          </h3>

          <p
            id="inquiry-step"
            className="mt-2 text-sm font-medium text-[#a4824e]"
          >
            Step {step} of 2:{" "}
            {step === 1 ? "About the job" : "Your contact information"}
          </p>

          <p className="mt-1 text-sm leading-6 text-[#687386]">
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
                  <option value={CLEANING_SERVICE}>Cleaning</option>
                  <option value="Laundry and Ironing">
                    Laundry and ironing
                  </option>
                  <option value="Packing & Unpacking">
                    Packing &amp; unpacking
                  </option>
                  <option value="Organization">Organization</option>
                  <option value="General inquiry">General inquiry</option>
                  <option value="Other">Other</option>
                </select>

                <FieldError field="service" errors={state.errors} />
              </div>

              {/* Cleaning questions: only when Cleaning is chosen */}
              {service === CLEANING_SERVICE && (
                <>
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

                    <FieldError field="square_feet" errors={state.errors} />
                  </div>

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

                    <FieldError field="cleaning_type" errors={state.errors} />
                  </div>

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
                        state.errors?.frequency ? "frequency-error" : undefined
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

                    <FieldError field="frequency" errors={state.errors} />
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
                  placeholder="Share any details that would help, such as pets, priorities, or timing."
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
                  <span className="ml-1 font-normal text-[#9aa2ad]">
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

              {/* Cloudflare Turnstile Protection: only on the step that submits */}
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

            {/* Buttons */}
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
                <button
                  type="button"
                  onClick={goToStepOne}
                  disabled={isPending}
                  className="inline-flex items-center justify-center rounded-full border border-[#e4ddd1] bg-white px-7 py-4 text-sm font-semibold text-[#172b46] transition-colors hover:bg-[#f6f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a4824e] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span aria-hidden="true" className="mr-3">
                    ←
                  </span>
                  Back
                </button>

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
            <p className="text-center text-xs leading-5 text-[#858090]">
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
    <p id={`${field}-error`} className="mt-2 text-sm text-red-700">
      {message}
    </p>
  );
}
