
import type { Metadata } from "next";
import { Suspense } from "react";
import { getOwner } from "@/lib/owner";
import AdminPhotoUpload from "@/components/admin-photo-upload";
import AdminPhotoList from "@/components/admin-photo-list";
import AdminContentEditor from "@/components/admin-content-editor";
import { NotOwner } from "../not-owner";

export const metadata: Metadata = {
  title: "Content | Rush Connect",
  robots: { index: false },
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
};

type Service = {
  id: string;
  name: string;
  description: string;
  service_key: string | null;
  is_active: boolean;
};

type PageText = {
  page: string;
  section: string;
  body: string;
};

type Photo = {
  id: string;
  title: string;
  service: string;
  before_path: string | null;
  after_path: string | null;
};

export default function ContentPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">
        Website content
      </h1>

      <Suspense fallback={<p>Loading website content...</p>}>
        <ContentOverview />
      </Suspense>
    </>
  );
}

async function ContentOverview() {
  const owner = await getOwner();

  // Verify administrator access before querying website content.
  const isAdmin = await owner.isAdmin;

  if (!isAdmin) {
    return <NotOwner />;
  }

  const { supabase } = owner;

  // Retrieve all website content after authorization succeeds.
  const [info, services, pageText, photos] = await Promise.all([
    supabase
      .from("business_info")
      .select("*")
      .eq("id", 1)
      .single(),

    supabase
      .from("services")
      .select("*")
      .order("sort_order")
      .order("created_at"),

    supabase
      .from("page_content")
      .select("*")
      .order("page")
      .order("sort_order"),

    supabase
      .from("photos")
      .select("*")
      .order("sort_order")
      .order("created_at"),
  ]);

  // Report database errors rather than silently displaying incomplete content.
  const databaseErrors = [
    info.error
      ? `Business information: ${info.error.message}`
      : null,
    services.error
      ? `Services: ${services.error.message}`
      : null,
    pageText.error
      ? `Page content: ${pageText.error.message}`
      : null,
    photos.error
      ? `Photos: ${photos.error.message}`
      : null,
  ].filter((error): error is string => error !== null);

  if (databaseErrors.length > 0) {
    console.error(
      "Admin content loading failed:",
      databaseErrors,
    );

    return (
      <section
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-5"
      >
        <h2 className="font-semibold text-red-800">
          Unable to load website content
        </h2>

        <p className="mt-2 text-sm text-red-700">
          Something went wrong while retrieving website content.
          Please refresh the page. If the problem continues,
          contact your developer.
        </p>
      </section>
    );
  }

  const business = info.data as BusinessInfo;
  const serviceList = (services.data ?? []) as Service[];
  const pageTextList = (pageText.data ?? []) as PageText[];
  const photoList = (photos.data ?? []) as Photo[];

  return (
    <div className="flex flex-col gap-8">
      {/* BUSINESS, HOME, ABOUT, AND SERVICE EDITORS */}

      <AdminContentEditor
        business={business}
        services={serviceList}
        pageText={pageTextList}
      />

      {/* BEFORE AND AFTER PHOTO MANAGEMENT */}

      <section>
        <div className="mb-3">
          <h2 className="text-lg font-semibold">
            Before and after photos
          </h2>
        </div>

        <AdminPhotoUpload />

        <div className="mt-4">
          {/* Keyed on the photo ids so a new upload resets the list. */}
          <AdminPhotoList
            key={photoList.map((photo) => photo.id).join(",")}
            initialPhotos={photoList}
          />
        </div>
      </section>
    </div>
  );
}
