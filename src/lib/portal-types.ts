// Data types shared by the Admin Portal's pages, editors and server actions.

// What every portal save or delete action returns.
export type ActionResult = {
  success: boolean;
  message: string;
};

export type InquiryStatus = "new" | "contacted" | "closed";

export type ReviewStatus = "pending" | "published" | "rejected";

export type BusinessInfo = {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  hours: string;
  service_location_note: string;
  service_areas: string[];
  instagram_url: string;
};

export type Service = {
  id: string;
  name: string;
  description: string;
  service_key: string | null;
  is_active: boolean;
};

export type PageText = {
  page: string;
  section: string;
  body: string;
};

export type Photo = {
  id: string;
  title: string;
  service: string;
  before_path: string | null;
  after_path: string | null;
};
