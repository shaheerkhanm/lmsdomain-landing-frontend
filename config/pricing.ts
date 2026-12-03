// ============================================================================
// config/pricing.ts
// Pricing v2 fallback configuration and calculation helpers.
// NOTE: Admin / backend is the source of truth. This file holds seed fallback
// values so that the site never renders empty when the backend is unreachable
// (e.g. during build / docker run).
// ============================================================================

export interface PlanLimits {
  activeLearners: number | "Custom";
  teamSeats: number | "Custom";
  storageGb: number | "Custom";
  bandwidthGbPerMonth: number | "Custom";
}

export interface PlanPriceMonthly {
  INR: number | null;
  USD: number | null;
}

export interface PricingPlanV2 {
  slug: string;
  name: string;
  tagline: string;
  audience: string;
  priceMonthly: PlanPriceMonthly;
  /** Exact yearly price (typed in Admin > Pricing, or from the central plans API). When set, it is used as is instead of the discount rule. */
  priceYearly?: PlanPriceMonthly;
  /** Admin: USD typed by hand even when USD follows INR (the backend has already worked out USD) */
  usdManual?: boolean;
  annualDiscountPercent: number;
  limits: PlanLimits;
  features: string[];
  /** Custom plans only: longer text on the detailed card under the plan cards */
  details?: string;
  /** Custom plans only: second list on the detailed card (blank = worked out from the comparison table) */
  moreFeatures?: string[];
  includesPrevious: boolean;
  isPopular: boolean;
  isCustom: boolean;
  sortOrder: number;
  active: boolean;
}

export interface ComparisonRowV2 {
  group: string;
  label: string;
  values: Record<string, boolean | string>;
}

export interface PricingV2Currencies {
  INR: { taxLabel: string };
  /** vatLabel / gstLabel: USD visitors in VAT or GST countries (lib/currency.ts taxRegionFromTimeZone) */
  USD: { taxLabel: string; vatLabel?: string; gstLabel?: string };
}

export type PricingCurrency = "INR" | "USD";

export interface PricingV2Data {
  annualMode: "monthsFree" | "percent";
  monthsFree: number;
  /** Billing period the pricing page opens on (missing = yearly) */
  defaultBilling?: "yearly" | "monthly";
  /** Admin: USD worked out from INR ("auto") or typed per plan. The backend sends the final USD prices. */
  usdMode?: "auto" | "manual";
  usdRate?: number;
  trialDays: number;
  currencies: PricingV2Currencies;
  plans: PricingPlanV2[];
  comparison: ComparisonRowV2[];
}

export const PRICING_V2_SLUG = "pricing-v2";

/**
 * Fallback values matching backend scripts/insert-pricing-v2.js.
 * Admin is the source of truth.
 */
export const DEFAULT_PRICING_V2: PricingV2Data = {
  annualMode: "monthsFree",
  monthsFree: 2,
  defaultBilling: "yearly",
  trialDays: 15,
  currencies: {
    INR: { taxLabel: "+ GST" },
    USD: { taxLabel: "+ applicable taxes" },
  },
  plans: [
    {
      slug: "starter",
      name: "Starter",
      tagline: "Launch your academy with your own branding.",
      audience: "Solo educators and new academies",
      priceMonthly: { INR: 3999, USD: 49 },
      annualDiscountPercent: 15,
      limits: {
        activeLearners: 500,
        teamSeats: 3,
        storageGb: 100,
        bandwidthGbPerMonth: 250,
      },
      features: [
        "0% commission on your sales",
        "Free LMS Domain subdomain with SSL",
        "Courses, batches and drip release",
        "LMS Domain app for Android and iOS",
        "Zoom, Google Meet and Teams live classes",
        "Tests, question banks and certificates",
        "DRM video, watermarks and screen-recording block",
        "Razorpay, Paytm, Stripe and DOKU checkout",
        "Coupons and GST invoices",
        "Email and WhatsApp notifications",
        "Blog and ebooks",
        "Data export",
      ],
      includesPrevious: false,
      isPopular: false,
      isCustom: false,
      sortOrder: 1,
      active: true,
    },
    {
      slug: "growth",
      name: "Growth",
      tagline: "Run live batches and grow your academy.",
      audience: "Coaching institutes running several batches",
      priceMonthly: { INR: 7999, USD: 99 },
      annualDiscountPercent: 20,
      limits: {
        activeLearners: 2000,
        teamSeats: 10,
        storageGb: 300,
        bandwidthGbPerMonth: 1000,
      },
      features: [
        "Your own domain with free SSL",
        "Subscriptions, bundles and affiliates",
        "Abandoned-cart recovery and upsells",
        "Community, badges and assignment grading",
        "SCORM and xAPI, API and webhooks",
        "1:1 tutor booking and bootcamps",
        "SMS notifications and offline payments",
        "B2B GST invoices",
        "Custom fonts and advanced branding",
        "Knowledge Base",
        "Live chat support",
      ],
      includesPrevious: true,
      isPopular: true,
      isCustom: false,
      sortOrder: 2,
      active: true,
    },
    {
      slug: "pro",
      name: "Pro",
      tagline: "AI and advanced controls for larger academies.",
      audience: "Larger academies and training companies",
      priceMonthly: { INR: 14999, USD: 199 },
      annualDiscountPercent: 20,
      limits: {
        activeLearners: 5000,
        teamSeats: 25,
        storageGb: 1000,
        bandwidthGbPerMonth: 3000,
      },
      features: [
        "Your own branded Android and iOS app",
        "Domie AI (5 million tokens a month)",
        "Single sign-on (SSO)",
        "Learner device limits",
        "Custom roles and permissions",
        "Remove \"Powered by LMS Domain\"",
        "Priority support",
      ],
      includesPrevious: true,
      isPopular: false,
      isCustom: false,
      sortOrder: 3,
      active: true,
    },
    {
      slug: "enterprise",
      name: "Enterprise",
      tagline: "For multi-branch institutes and custom needs.",
      audience: "Multi-branch institutes",
      priceMonthly: { INR: null, USD: null },
      annualDiscountPercent: 0,
      limits: {
        activeLearners: "Custom",
        teamSeats: "Custom",
        storageGb: "Custom",
        bandwidthGbPerMonth: "Custom",
      },
      features: [
        "Multiple academies or branches",
        "Custom features",
        "Uptime SLA",
        "Free migration",
        "Dedicated account manager",
      ],
      includesPrevious: true,
      isPopular: false,
      isCustom: true,
      sortOrder: 4,
      active: true,
    },
  ],
  comparison: [
    { group: "Limits & quotas", label: "Active learners", values: { starter: "Up to 500", growth: "Up to 2,000", pro: "Up to 5,000", enterprise: "Custom" } },
    { group: "Limits & quotas", label: "Admin & teacher seats", values: { starter: "3 seats", growth: "10 seats", pro: "25 seats", enterprise: "Custom" } },
    { group: "Limits & quotas", label: "Video & file storage", values: { starter: "100 GB", growth: "300 GB", pro: "1,000 GB (1 TB)", enterprise: "Custom" } },
    { group: "Limits & quotas", label: "Bandwidth per month", values: { starter: "250 GB", growth: "1,000 GB", pro: "3,000 GB", enterprise: "Custom" } },
    { group: "Website & brand", label: "Custom domain with free SSL", values: { starter: "Free subdomain", growth: true, pro: true, enterprise: true } },
    { group: "Website & brand", label: "Learner app for Android & iOS", values: { starter: "LMS Domain app", growth: "LMS Domain app", pro: "Your branded app", enterprise: "Your branded app" } },
    { group: "Website & brand", label: "Your academy in any language", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Website & brand", label: "Custom fonts & advanced branding", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Website & brand", label: "Remove 'Powered by LMS Domain'", values: { starter: false, growth: false, pro: true, enterprise: true } },
    { group: "Website & brand", label: "Multiple academies or branches", values: { starter: false, growth: false, pro: false, enterprise: true } },
    { group: "Teaching", label: "Courses, batches & drip schedule", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Live classes on Zoom, Google Meet & Teams", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "1:1 Tutor booking", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Bootcamps", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Knowledge Base", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Video watermarking", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "DRM-encrypted video", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Screen-recording block in the apps", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Community & discussions", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "Badges & gamification", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Teaching", label: "SCORM & xAPI course import", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Tests & certificates", label: "Timed tests & question banks", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Tests & certificates", label: "Automated certificates", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Tests & certificates", label: "Assignment grading", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "0% commission on course sales", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "Razorpay, Paytm, Stripe & DOKU checkout", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "Discount coupons", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "GST invoices (B2C & B2B)", values: { starter: "B2C only", growth: "B2C & B2B", pro: "B2C & B2B", enterprise: "B2C & B2B" } },
    { group: "Selling", label: "Offline payment approval", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "Subscriptions & bundles", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "Affiliate program", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Selling", label: "Abandoned-cart recovery & upsells", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Team & control", label: "Custom roles & permissions", values: { starter: false, growth: false, pro: true, enterprise: true } },
    { group: "Team & control", label: "Learner concurrent device limits", values: { starter: false, growth: false, pro: true, enterprise: true } },
    { group: "Team & control", label: "Single sign-on (SSO)", values: { starter: false, growth: false, pro: true, enterprise: true } },
    { group: "Team & control", label: "API & webhooks", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Team & control", label: "Data export", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "AI", label: "Domie AI teaching & assistant suite", values: { starter: false, growth: false, pro: "5M tokens / month", enterprise: "Custom limit" } },
    { group: "Support", label: "Email notifications", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Support", label: "WhatsApp notifications", values: { starter: true, growth: true, pro: true, enterprise: true } },
    { group: "Support", label: "SMS notifications", values: { starter: false, growth: true, pro: true, enterprise: true } },
    { group: "Support", label: "Support level", values: { starter: "Email & in-app messages", growth: "Email & live chat", pro: "Priority email & live chat", enterprise: "Dedicated account manager & SLA" } },
    { group: "Support", label: "Free migration service", values: { starter: false, growth: false, pro: false, enterprise: true } },
    { group: "Support", label: "Uptime SLA", values: { starter: false, growth: false, pro: false, enterprise: "99.9% SLA" } },
  ],
};

/**
 * Format currency amounts:
 * - INR uses Indian number grouping (e.g. ₹1,49,990)
 * - USD uses standard commas (e.g. $1,990)
 */
export function formatPrice(amount: number, currency: PricingCurrency): string {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return `$${amount.toLocaleString("en-US")}`;
}

export interface ComputedPlanPricing {
  monthly: number | null;
  yearly: number | null;
  perMonthEquivalent: number | null;
  yearlySavingsLabel: string;
  taxLabel: string;
}

/**
 * Compute yearly pricing according to Admin settings:
 * - annualMode "monthsFree": monthly × (12 − monthsFree), label "{monthsFree} months free"
 * - annualMode "percent": monthly × 12 × (1 − annualDiscountPercent/100)
 *   rounded to nearest 10 (INR) or whole dollar (USD), label "Save N%"
 * Also computes per-month equivalent ("₹3,333/mo billed yearly").
 */
export function computePlanPricing(
  plan: PricingPlanV2,
  currency: PricingCurrency,
  annualMode: "monthsFree" | "percent",
  monthsFree: number,
  taxLabel: string
): ComputedPlanPricing {
  const monthly = plan.priceMonthly?.[currency] ?? null;

  if (monthly === null) {
    return {
      monthly: null,
      yearly: null,
      perMonthEquivalent: null,
      yearlySavingsLabel: "",
      taxLabel,
    };
  }

  let yearly: number;
  let yearlySavingsLabel: string;
  const exactYearly = plan.priceYearly?.[currency];

  if (typeof exactYearly === "number" && exactYearly > 0) {
    // Exact yearly price: show "N months free" when it is a whole number of months, else "Save N%"
    yearly = exactYearly;
    const free = 12 - yearly / monthly;
    yearlySavingsLabel =
      Math.abs(free - Math.round(free)) < 0.001 && Math.round(free) >= 1
        ? `${Math.round(free)} months free`
        : `Save ${Math.max(0, Math.round((1 - yearly / (monthly * 12)) * 100))}%`;
  } else if (annualMode === "percent") {
    const discount = plan.annualDiscountPercent || 0;
    const rawYearly = monthly * 12 * (1 - discount / 100);
    if (currency === "INR") {
      yearly = Math.round(rawYearly / 10) * 10;
    } else {
      yearly = Math.round(rawYearly);
    }
    yearlySavingsLabel = `Save ${discount}%`;
  } else {
    const freeMonths = typeof monthsFree === "number" ? monthsFree : 2;
    yearly = monthly * (12 - freeMonths);
    yearlySavingsLabel = `${freeMonths} months free`;
  }

  const perMonthEquivalent = Math.round(yearly / 12);

  return {
    monthly,
    yearly,
    perMonthEquivalent,
    yearlySavingsLabel,
    taxLabel,
  };
}

/** The billing period the pricing page opens on: yearly unless the admin chose monthly. */
export const defaultBillingOf = (data: Pick<PricingV2Data, "defaultBilling">): "yearly" | "monthly" =>
  data.defaultBilling === "monthly" ? "monthly" : "yearly";

/** Real yearly saving of a plan in %, from the prices visitors see (typed yearly prices included). */
export function yearlySavingPercent(plan: PricingPlanV2, data: Pick<PricingV2Data, "annualMode" | "monthsFree">, currency: PricingCurrency = "INR"): number {
  const c = computePlanPricing(plan, currency, data.annualMode, data.monthsFree, "");
  if (!c.monthly || c.yearly === null) return 0;
  return Math.max(0, Math.round((1 - c.yearly / (c.monthly * 12)) * 100));
}

/** Label beside the Yearly toggle: "2 months free" when every plan follows the months-free rule, else "Save up to N%". */
export function yearlyToggleLabel(data: PricingV2Data): string | undefined {
  const paid = data.plans.filter((p) => p.active !== false && !p.isCustom && p.priceMonthly?.INR != null);
  if (!paid.length) return undefined;
  const typed = paid.some((p) => typeof p.priceYearly?.INR === "number" && (p.priceYearly.INR as number) > 0);
  if (data.annualMode === "monthsFree" && !typed && data.monthsFree > 0) return `${data.monthsFree} months free`;
  const best = Math.max(0, ...paid.map((p) => yearlySavingPercent(p, data)));
  return best > 0 ? `Save up to ${best}%` : undefined;
}
