"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { useRecaptcha } from "./useRecaptcha";

// Google reCAPTCHA ("I'm not a robot") on the enquiry forms, when switched on in
// Admin > Leads > Settings. The backend checks the token with the secret key.
// If the box can't load (blocked, offline), the form still sends: the enquiry
// arrives in Leads > Spam marked "reCAPTCHA not completed".

let configPromise: Promise<string> | null = null;
const loadSiteKey = () => {
  if (!configPromise) {
    configPromise = fetch("/api/enquiry/config")
      .then((r) => r.json())
      .then((d) => (typeof d?.recaptchaSiteKey === "string" ? d.recaptchaSiteKey : ""))
      .catch(() => "");
  }
  return configPromise;
};

export function useEnquiryRecaptcha() {
  const [siteKey, setSiteKey] = useState("");
  const recaptcha = useRecaptcha(siteKey, () => undefined);

  useEffect(() => {
    let alive = true;
    loadSiteKey().then((key) => alive && setSiteKey(key));
    return () => {
      alive = false;
    };
  }, []);

  const widget = siteKey ? (
    <div className="min-h-[78px]">
      <Script {...recaptcha.scriptProps} />
      <div ref={recaptcha.containerRef} />
    </div>
  ) : null;

  /** ok = may send; token goes in the payload as recaptchaToken */
  const check = (): { ok: boolean; token?: string } => {
    // Off, still loading or failed to load: don't hold the visitor up
    if (!siteKey || recaptcha.state !== "ready") return { ok: true };
    const token = recaptcha.getToken();
    return token ? { ok: true, token } : { ok: false };
  };

  return { widget, check, reset: recaptcha.reset };
}
