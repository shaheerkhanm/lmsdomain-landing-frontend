// ============================================================================
// Google Analytics 4 (browser side).
//
// Loaded only on the live site (components/analytics/Analytics.tsx).
// Consent Mode: ad cookies are always off. Analytics cookies are off in
// Europe / UK / Switzerland until the visitor accepts the banner, on elsewhere.
// Anyone can change their choice from "Cookie settings" in the footer.
// ============================================================================

export const CONSENT_KEY = "lmsd-consent"; // "granted" | "denied"
export const COOKIE_SETTINGS_EVENT = "lmsd:cookie-settings";

type Gtag = (...args: unknown[]) => void;
const gtag = (): Gtag | null =>
  typeof window !== "undefined" && typeof (window as any).gtag === "function" ? (window as any).gtag : null;

/** True when Google Analytics is on this page (live site only). */
export const analyticsOn = () => Boolean(gtag());

/** Sends a GA4 event (does nothing when analytics isn't loaded). */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  try {
    gtag()?.("event", name, params);
  } catch {
    /* never break the page for analytics */
  }
}

export function storedConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(choice: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  gtag()?.("consent", "update", { analytics_storage: choice });
}

/** Visitors whose clock is set to a European time zone see the banner. */
export function inConsentRegion(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
  } catch {
    return false;
  }
}

export const openCookieSettings = () => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
