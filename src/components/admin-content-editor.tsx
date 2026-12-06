
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  saveBusinessInfo,
  savePageText,
  saveServiceDescription,
} from "@/app/admin/content/actions";

type SaveResult = {
  success: boolean;
  message: string;
};

type BusinessInfo = {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  hours: string;
  service_location_note: string;
  service_areas: string[];
  instagram_url: string;
  updated_at: string;
};

type Service = {
  id: string;
  name: string;
  description: string;
  highlights: string[];
};

type PageText = {
  page: string;
  section: string;
  body: string;
  updated_at: string;
};

type Props = {
  business: BusinessInfo | null;
  services: Service[];
  pageText: PageText[];
};

type SaveAction = (formData: FormData) => Promise<SaveResult>;

type SaveButtonProps = {
  section: string;
  pendingKeys: ReadonlySet<string>;
  messages: Record<string, SaveResult | undefined>;
};

const inputClass =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#70438f] focus:ring-1 focus:ring-[#a87bc7]";

const textareaClass =
  "w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#70438f] focus:ring-1 focus:ring-[#a87bc7]";

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1 block text-sm font-medium text-gray-700">
      {children}
    </span>
  );
}

function SaveButton({
  section,
  pendingKeys,
  messages,
}: SaveButtonProps) {
  const isPending = pendingKeys.has(section);
  const result = messages[section];

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-[#70438f] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#5a3574] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save changes"}
      </button>

      {result && (
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${
            result.success ? "text-green-700" : "text-red-700"
          }`}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}

export default function AdminContentEditor({
  business,
  services,
  pageText,
}: Props) {
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(
    () => new Set(),
  );

  const [messages, setMessages] = useState<
    Record<string, SaveResult | undefined>
  >({});

  async function handleSave(
    event: FormEvent<HTMLFormElement>,
    action: SaveAction,
    key: string,
  ) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setPendingKeys((previous) => {
      const next = new Set(previous);
      next.add(key);
      return next;
    });

    setMessages((previous) => ({
      ...previous,
      [key]: undefined,
    }));

    try {
      const result = await action(formData);

      setMessages((previous) => ({
        ...previous,
        [key]: result,
      }));
    } catch (error) {
      console.error("Content save failed:", error);

      setMessages((previous) => ({
        ...previous,
        [key]: {
          success: false,
          message: "Something went wrong. Please try again.",
        },
      }));
    } finally {
      setPendingKeys((previous) => {
        const next = new Set(previous);
        next.delete(key);
        return next;
      });
    }
  }

  function getPageBody(page: string, section: string) {
    return (
      pageText.find(
        (item) => item.page === page && item.section === section,
      )?.body ?? ""
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* BUSINESS INFORMATION */}
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="mb-2 text-lg font-semibold">
          Business information
        </h2>

        <p className="mb-5 text-sm text-gray-600">
          Update the business details displayed on your website.
        </p>

        <form
          onSubmit={(event) =>
            handleSave(event, saveBusinessInfo, "business")
          }
          className="flex flex-col gap-4"
        >
          <div>
            <FieldLabel>Business name</FieldLabel>
            <input
              className={inputClass}
              name="name"
              defaultValue={business?.name ?? ""}
              maxLength={150}
              required
            />
          </div>

          <div>
            <FieldLabel>Tagline</FieldLabel>
            <input
              className={inputClass}
              name="tagline"
              defaultValue={business?.tagline ?? ""}
              maxLength={200}
            />
          </div>

          <div>
            <FieldLabel>Phone</FieldLabel>
            <input
              className={inputClass}
              name="phone"
              type="tel"
              defaultValue={business?.phone ?? ""}
              maxLength={30}
            />
          </div>

          <div>
            <FieldLabel>Email</FieldLabel>
            <input
              className={inputClass}
              name="email"
              type="email"
              defaultValue={business?.email ?? ""}
              maxLength={254}
            />
          </div>

          <div>
            <FieldLabel>Business hours</FieldLabel>
            <input
              className={inputClass}
              name="hours"
              defaultValue={business?.hours ?? ""}
              maxLength={300}
            />
          </div>

          <div>
            <FieldLabel>Service location note</FieldLabel>
            <textarea
              className={textareaClass}
              name="service_location_note"
              rows={3}
              maxLength={300}
              defaultValue={business?.service_location_note ?? ""}
              placeholder="Mobile service — I travel to customers' homes."
            />
            <p className="mt-1 text-xs text-gray-500">
              Explain where services are provided. Do not enter a physical
              office address.
            </p>
          </div>

          <div>
            <FieldLabel>Instagram URL</FieldLabel>
            <input
              className={inputClass}
              name="instagram_url"
              type="url"
              placeholder="https://www.instagram.com/youraccount"
              defaultValue={business?.instagram_url ?? ""}
              maxLength={500}
            />
          </div>

          <div>
            <FieldLabel>Service areas</FieldLabel>
            <textarea
              className={textareaClass}
              name="service_areas"
              rows={4}
              placeholder="Enter one service area per line."
              defaultValue={business?.service_areas?.join("\n") ?? ""}
            />
            <p className="mt-1 text-xs text-gray-500">
              Enter each service area on a separate line.
            </p>
          </div>

          <SaveButton
            section="business"
            pendingKeys={pendingKeys}
            messages={messages}
          />
        </form>
      </section>

      {/* HOME PAGE */}
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="mb-2 text-lg font-semibold">
          Home page content
        </h2>

        <p className="mb-5 text-sm text-gray-600">
          Edit the introduction displayed on your homepage.
        </p>

        <form
          onSubmit={(event) =>
            handleSave(event, savePageText, "home-intro")
          }
        >
          <input type="hidden" name="page" value="home" />
          <input type="hidden" name="section" value="intro" />

          <FieldLabel>Homepage introduction</FieldLabel>

          <textarea
            className={textareaClass}
            name="body"
            rows={6}
            maxLength={5000}
            defaultValue={getPageBody("home", "intro")}
            placeholder="Enter your homepage introduction."
          />

          <SaveButton
            section="home-intro"
            pendingKeys={pendingKeys}
            messages={messages}
          />
        </form>
      </section>

      {/* ABOUT PAGE */}
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="mb-2 text-lg font-semibold">
          About page content
        </h2>

        <p className="mb-5 text-sm text-gray-600">
          Update your business story and values.
        </p>

        <form
          onSubmit={(event) =>
            handleSave(event, savePageText, "about-story")
          }
          className="mb-6"
        >
          <input type="hidden" name="page" value="about" />
          <input type="hidden" name="section" value="story" />

          <FieldLabel>Business story</FieldLabel>

          <textarea
            className={textareaClass}
            name="body"
            rows={6}
            maxLength={5000}
            defaultValue={getPageBody("about", "story")}
            placeholder="Tell visitors about the business."
          />

          <SaveButton
            section="about-story"
            pendingKeys={pendingKeys}
            messages={messages}
          />
        </form>

        <div className="border-t border-gray-200 pt-5">
          <form
            onSubmit={(event) =>
              handleSave(event, savePageText, "about-values")
            }
          >
            <input type="hidden" name="page" value="about" />
            <input type="hidden" name="section" value="values" />

            <FieldLabel>Business values</FieldLabel>

            <textarea
              className={textareaClass}
              name="body"
              rows={6}
              maxLength={5000}
              defaultValue={getPageBody("about", "values")}
              placeholder="Describe the values behind the business."
            />

            <SaveButton
              section="about-values"
              pendingKeys={pendingKeys}
              messages={messages}
            />
          </form>
        </div>
      </section>

      {/* SERVICE DESCRIPTIONS */}
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="mb-2 text-lg font-semibold">
          Service descriptions
        </h2>

        <p className="mb-5 text-sm text-gray-600">
          Update the descriptions of your existing services.
          Service names and highlights are not changed here.
        </p>

        {services.length === 0 ? (
          <p className="text-sm text-gray-600">
            No services are currently available to edit.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {services.map((service) => {
              const section = `service-${service.id}`;

              return (
                <form
                  key={service.id}
                  onSubmit={(event) =>
                    handleSave(
                      event,
                      saveServiceDescription,
                      section,
                    )
                  }
                  className="border-t border-gray-200 pt-5 first:border-t-0 first:pt-0"
                >
                  <input
                    type="hidden"
                    name="id"
                    value={service.id}
                  />

                  <h3 className="mb-3 font-semibold">
                    {service.name}
                  </h3>

                  <FieldLabel>Description</FieldLabel>

                  <textarea
                    className={textareaClass}
                    name="description"
                    rows={5}
                    maxLength={1000}
                    required
                    defaultValue={service.description}
                    placeholder={`Describe ${service.name.toLowerCase()}.`}
                  />

                  {service.highlights.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1 text-xs font-medium text-gray-600">
                        Existing service highlights
                      </p>

                      <ul className="list-disc pl-5 text-sm text-gray-600">
                        {service.highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <SaveButton
                    section={section}
                    pendingKeys={pendingKeys}
                    messages={messages}
                  />
                </form>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
