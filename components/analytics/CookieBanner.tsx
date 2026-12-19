"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { COOKIE_SETTINGS_EVENT, inConsentRegion, setConsent, storedConsent } from "@/lib/analytics";

/**
 * Small analytics-cookie notice. Shown on its own only to visitors in Europe / UK
 * who haven't chosen yet; anyone can open it from "Cookie settings" in the footer.
 */
export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!storedConsent() && inConsentRegion()) setOpen(true);
    const show = () => setOpen(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, show);
  }, []);

  if (!open) return null;

  const choose = (choice: "granted" | "denied") => {
    setConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[400px] rounded-2xl border border-[#ECECF1] bg-white p-5 font-sans text-[#151517] shadow-[0_1px_2px_rgba(16,16,24,0.06),0_24px_48px_-20px_rgba(16,16,24,0.35)] sm:left-5 sm:right-auto sm:bottom-5 sm:mx-0"
    >
      <p className="text-[14px] font-semibold">Analytics cookies</p>
      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#52525B]">
        We'd like to use Google Analytics cookies to see which pages help visitors. No advertising cookies.{" "}
        <Link href="/privacy-policy" className="underline hover:text-[#151517]">
          Privacy policy
        </Link>
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="h-10 flex-1 cursor-pointer rounded-full bg-[#0A0A0B] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C4BFF]"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="h-10 flex-1 cursor-pointer rounded-full border border-[#E4E4E7] bg-white px-4 text-[13.5px] font-semibold text-[#151517] transition-colors hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C4BFF]"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
