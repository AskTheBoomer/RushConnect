import type { Metadata } from "next";
import { Suspense } from "react";
import BrandLogo from "@/components/brand-logo";
import { LoginForm, TimeoutNotice } from "./login-form";

export const metadata: Metadata = {
  title: "Admin login | Rush Connect",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="admin-portal flex min-h-screen items-center justify-center bg-[#f5f1f8] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#e9e4ee] border-t-4 border-t-[#a87bc7] bg-white p-8 shadow-[0_8px_24px_rgba(29,27,34,0.08)]">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <BrandLogo />
          <div>
            <p className="font-display text-sm tracking-[0.12em] text-[#1d1b22] uppercase">
              Evelyn Rush Solutions
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#70438f]">
              Admin login
            </h1>
          </div>
        </div>
        <Suspense fallback={null}>
          <TimeoutNotice />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}
