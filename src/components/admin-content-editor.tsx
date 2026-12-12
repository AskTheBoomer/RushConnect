
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  saveBusinessInfo,
  savePageText,
  saveService,
  addService,
  moveService,
  setServiceVisibility,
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
  service_key: string | null;
  sort_order: number;
  is_active: boolean;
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
  label?: string;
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
  label = "Save changes",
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
        {isPending ? "Saving..." : label}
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

  // Runs one save action and shows its result next to the matching section.
  async function runAction(
    action: SaveAction,
    key: string,
    formData: FormData,
  ): Promise<SaveResult | undefined> {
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

      return result;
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

  async function handleSave(
    event: FormEvent<HTMLFormElement>,
    action: SaveAction,
    key: string,
  ) {
    event.preventDefault();
    await runAction(action, key, new FormData(event.currentTarget));
  }

  // For the move and hide buttons, which send only the service id.
  function runServiceButton(
    action: SaveAction,
    serviceId: string,
    extra: Record<string, string>,
  ) {
    const formData = new FormData();
    formData.set("id", serviceId);
    for (const [name, value] of Object.entries(extra)) {
      formData.set(name, value);
    }
    void runAction(action, `service-${serviceId}`, formData);
  }

  async function handleAddService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await runAction(
      addService,
      "service-new",
      new FormData(form),
    );
    if (result?.success) {
      form.reset();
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

      {/* SERVICES (FR-05.1) */}
      <section className="rounded-lg border border-gray-200 p-5">
        <h2 className="mb-2 text-lg font-semibold">Services</h2>

        <p className="mb-5 text-sm text-gray-600">
          Add, edit, reorder, or hide the services shown on your website.
          The website and the inquiry form list them in this order. A
          hidden service stays saved here, so you can show it again later.
        </p>

        {services.length === 0 ? (
          <p className="text-sm text-gray-600">
            No services have been added yet.
          </p>
        ) : (
          <ol className="flex flex-col gap-6">
            {services.map((service, index) => {
              const section = `service-${service.id}`;
              const isPending = pendingKeys.has(section);
              const nameLocked = service.service_key === "cleaning";
              const nameId = `${section}-name`;
              const descriptionId = `${section}-description`;

              return (
                <li
                  key={service.id}
                  className={`rounded-lg border p-4 ${
                    service.is_active
                      ? "border-gray-200"
                      : "border-dashed border-gray-300 bg-gray-50"
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h3 className="mr-auto font-semibold">
                      {index + 1}. {service.name}
                      {!service.is_active && (
                        <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
                          Hidden from website
                        </span>
                      )}
                    </h3>

                    <button
                      type="button"
                      disabled={isPending || index === 0}
                      onClick={() =>
                        runServiceButton(moveService, service.id, {
                          direction: "up",
                        })
                      }
                      aria-label={`Move ${service.name} up`}
                      className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↑ Up
                    </button>

                    <button
                      type="button"
                      disabled={isPending || index === services.length - 1}
                      onClick={() =>
                        runServiceButton(moveService, service.id, {
                          direction: "down",
                        })
                      }
                      aria-label={`Move ${service.name} down`}
                      className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↓ Down
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        runServiceButton(setServiceVisibility, service.id, {
                          show: service.is_active ? "false" : "true",
                        })
                      }
                      className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {service.is_active ? "Hide from website" : "Show on website"}
                    </button>
                  </div>

                  <form
                    onSubmit={(event) =>
                      handleSave(event, saveService, section)
                    }
                  >
                    <input type="hidden" name="id" value={service.id} />

                    <label htmlFor={nameId}>
                      <FieldLabel>Name</FieldLabel>
                    </label>
                    <input
                      id={nameId}
                      className={`${inputClass} disabled:bg-gray-100 disabled:text-gray-600`}
                      name="name"
                      maxLength={100}
                      required
                      disabled={nameLocked}
                      defaultValue={service.name}
                    />
                    {nameLocked && (
                      <p className="mt-1 text-xs text-gray-600">
                        This name can&apos;t be changed because the
                        inquiry form&apos;s cleaning questions depend on it.
                      </p>
                    )}

                    <label htmlFor={descriptionId} className="mt-4 block">
                      <FieldLabel>Description</FieldLabel>
                    </label>
                    <textarea
                      id={descriptionId}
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
                </li>
              );
            })}
          </ol>
        )}

        {/* ADD A SERVICE */}
        <form
          onSubmit={handleAddService}
          className="mt-8 border-t border-gray-200 pt-5"
        >
          <h3 className="mb-1 font-semibold">Add a service</h3>
          <p className="mb-4 text-sm text-gray-600">
            New services appear at the end of the list with the standard
            purple style and photo. You can move them afterward.
          </p>

          <label htmlFor="new-service-name">
            <FieldLabel>Name</FieldLabel>
          </label>
          <input
            id="new-service-name"
            className={inputClass}
            name="name"
            maxLength={100}
            required
            placeholder="For example: Window washing"
          />

          <label htmlFor="new-service-description" className="mt-4 block">
            <FieldLabel>Description</FieldLabel>
          </label>
          <textarea
            id="new-service-description"
            className={textareaClass}
            name="description"
            rows={4}
            maxLength={1000}
            required
            placeholder="Describe what this service includes."
          />

          <SaveButton
            section="service-new"
            pendingKeys={pendingKeys}
            messages={messages}
            label="Add service"
          />
        </form>
      </section>
    </div>
  );
}
