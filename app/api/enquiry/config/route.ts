import { NextResponse } from "next/server";
import { getBackendBaseUrl } from "@/lib/api/client";

// The enquiry forms' settings from Admin > Leads > Settings: the reCAPTCHA site key
// when the "I'm not a robot" check is switched on ("" when off).
export async function GET() {
  try {
    const baseUrl = getBackendBaseUrl();
    if (!baseUrl) return NextResponse.json({ recaptchaSiteKey: "" });
    const res = await fetch(`${baseUrl}/api/enquiry/config`, { next: { revalidate: 60 } });
    const data = await res.json().catch(() => null);
    const key = typeof data?.data?.recaptchaSiteKey === "string" ? data.data.recaptchaSiteKey : "";
    return NextResponse.json({ recaptchaSiteKey: /^[A-Za-z0-9_-]{20,80}$/.test(key) ? key : "" });
  } catch {
    return NextResponse.json({ recaptchaSiteKey: "" });
  }
}
