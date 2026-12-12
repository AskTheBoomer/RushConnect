
import Link from "next/link";
import BrandLogo from "@/components/brand-logo";
import { logout } from "../login/actions";
import IdleLogout from "./idle-logout";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/content", label: "Content" },
] as const;

// Shared owner portal frame with navigation and logout.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-portal flex min-h-screen flex-col bg-[#f5f1f8] text-[#1d1b22]">
      <header className="border-b-2 border-[#a87bc7] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            <BrandLogo />
            <span className="leading-tight">
              <span className="block font-display text-base tracking-[0.12em] text-[#1d1b22] uppercase">
                Evelyn Rush Solutions
              </span>
              <span className="block text-xs font-semibold tracking-[0.18em] text-[#70438f] uppercase">
                Admin Portal
              </span>
            </span>
          </Link>

          <nav className="flex flex-wrap gap-4 text-sm font-medium">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[#3d3846] transition-colors hover:text-[#70438f] hover:underline"
              >
                {link.label}
              </Link>
            ))}

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#326b63] transition-colors hover:text-[#70438f] hover:underline"
            >
              View website →
            </a>
          </nav>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-[#70438f] px-4 py-1.5 text-sm font-medium text-[#70438f] transition-colors hover:bg-[#70438f] hover:text-white"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto my-8 w-full max-w-5xl flex-1 rounded-2xl border border-[#e9e4ee] bg-white px-5 py-8 shadow-[0_8px_24px_rgba(29,27,34,0.06)] sm:px-8">
        {children}
      </main>

      <IdleLogout />
    </div>
  );
}
