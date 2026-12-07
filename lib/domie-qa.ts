import {
  DEFAULT_PRICING_V2,
  computePlanPricing,
  formatPrice,
  type PricingCurrency,
  type PricingV2Data,
} from "@/config/pricing";
import { entity } from "@/content/entity";
import { defaultContactDetails } from "@/content/contact";
import { mentionsNotLive } from "@/lib/claims";

export interface DomieActionLink {
  label: string;
  href: string;
  isDemoTrigger?: boolean;
}

export interface DomieReply {
  id: string;
  answer: string;
  links?: DomieActionLink[];
  followUps?: string[];
  matched: boolean;
}

export const DOMIE_STARTER_QUESTIONS: string[] = [
  "How much does LMS Domain cost?",
  "Do you charge any sales commission?",
  "Do I get a branded mobile app?",
  "Can I run live classes on Zoom & Meet?",
  "How fast can we launch?",
];

interface QaEntry {
  id: string;
  title: string;
  /** High-signal domain keywords (+5 points) */
  strongKeywords: string[];
  /** Supporting context keywords (+2 points) */
  keywords: string[];
  /** Multi-word phrase matches (+7 points) */
  phrases: string[];
  answer: (ctx: { currency: PricingCurrency; pricing: PricingV2Data }) => string;
  links?: DomieActionLink[];
  followUps?: string[];
}

function summarizePlans(pricing: PricingV2Data, currency: PricingCurrency): string {
  const plans = [...(pricing.plans || [])]
    .filter((p) => p.active !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const lines = plans.map((plan) => {
    if (plan.isCustom) {
      return `• ${plan.name}: Custom pricing (multi-branch institutes, uptime SLA, free migration)`;
    }
    const calc = computePlanPricing(
      plan,
      currency,
      pricing.annualMode,
      pricing.monthsFree,
      pricing.currencies?.[currency]?.taxLabel || ""
    );
    const monthly =
      calc.monthly !== null ? `${formatPrice(calc.monthly, currency)}/mo billed monthly` : "";
    const yearly =
      calc.perMonthEquivalent !== null
        ? `${formatPrice(calc.perMonthEquivalent, currency)}/mo billed yearly`
        : "";
    const learners =
      typeof plan.limits?.activeLearners === "number"
        ? `up to ${plan.limits.activeLearners.toLocaleString("en-US")} active learners`
        : "custom learners";
    const priceText = [yearly, monthly].filter(Boolean).join(" (or ");
    const closed = yearly && monthly ? `${priceText})` : priceText;
    return `• ${plan.name}: ${closed} — ${learners}`;
  });

  return [
    `LMS Domain has four plans with a ${pricing.trialDays}-day free trial and 0% commission on your sales:`,
    ...lines,
  ].join("\n");
}

const QA_ENTRIES: QaEntry[] = [
  {
    id: "pricing",
    title: "Pricing & Plans",
    strongKeywords: [
      "price",
      "pricing",
      "cost",
      "plan",
      "plans",
      "starter",
      "growth",
      "enterprise",
      "inr",
      "usd",
      "rupees",
      "dollar",
      "dollars",
      "currency",
    ],
    keywords: [
      "pro",
      "cheap",
      "budget",
      "tier",
      "tiers",
      "monthly",
      "yearly",
      "annual",
      "discount",
      "fee",
      "fees",
    ],
    phrases: [
      "how much",
      "what does it cost",
      "pricing plan",
      "monthly price",
      "yearly plan",
      "annual discount",
    ],
    answer: ({ currency, pricing }) =>
      `${summarizePlans(pricing, currency)}\n\nIndia academies pay in INR (+ GST) and international academies pay in USD. Yearly billing saves you ${pricing.monthsFree} months compared to monthly.`,
    links: [
      { label: "Compare all plans", href: "/pricing" },
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
    ],
    followUps: [
      "Is there a free trial?",
      "Do you charge any sales commission?",
      "What counts as an active learner?",
    ],
  },
  {
    id: "commission",
    title: "Sales Commission",
    strongKeywords: ["commission", "commissions", "cut", "revenue"],
    keywords: ["share", "percentage", "transaction", "payout", "keep", "sales"],
    phrases: ["take a commission", "sales commission", "charge commission", "percentage of sales"],
    answer: () =>
      "No — LMS Domain charges 0% platform commission on every plan. Payments go straight to your own gateway account, so you keep 100% of your course revenue (standard payment gateway fees like Razorpay or Stripe still apply).",
    links: [
      { label: "Selling & checkout", href: "/platform/sell" },
      { label: "Compare plans", href: "/pricing" },
    ],
    followUps: [
      "Which payment gateways do you support?",
      "Can I issue GST invoices?",
    ],
  },
  {
    id: "trial",
    title: "Free Trial & Switching Plans",
    strongKeywords: ["trial", "overage"],
    keywords: ["free", "credit", "card", "upgrade", "downgrade", "switch", "cancel", "limit", "limits", "exceed"],
    phrases: ["free trial", "try for free", "change plan", "go over limits", "plan limits"],
    answer: ({ pricing }) =>
      `Yes! You can try any plan free for ${pricing.trialDays} days with no credit card needed. You can upgrade or downgrade anytime, and if you ever exceed learner or storage limits, we contact you first to adjust — never surprise charges.`,
    links: [
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
      { label: "View pricing", href: "/pricing" },
    ],
    followUps: [
      "What counts as an active learner?",
      "How fast can we launch?",
    ],
  },
  {
    id: "active-learner",
    title: "Active Learners",
    strongKeywords: ["learners"],
    keywords: ["active", "learner", "student", "students", "seat", "seats", "enrolled"],
    phrases: ["active learner", "what counts as an active", "admin seats"],
    answer: () =>
      "An active learner is any learner who signs in to your academy at least once during the billing month. Inactive learners stored in your directory don't count toward your monthly active learner limit.",
    links: [{ label: "View plan limits", href: "/pricing" }],
    followUps: ["What happens if I go over plan limits?", "How much does LMS Domain cost?"],
  },
  {
    id: "custom-domain",
    title: "Custom Domain & White-Label",
    strongKeywords: ["domain", "subdomain", "ssl", "whitelabel"],
    keywords: ["white", "label", "brand", "branding", "logo", "font", "fonts", "website", "powered", "seo", "blog"],
    phrases: ["own domain", "custom domain", "white label", "remove powered by", "my brand"],
    answer: () =>
      "Yes! Starter runs on a free LMS Domain subdomain with SSL, and Growth and up include your own custom domain (like academy.yourbrand.com) with free SSL, custom fonts, and a homepage builder. On Pro and Enterprise, you can also remove \"Powered by LMS Domain\".",
    links: [
      { label: "Brand & domain features", href: "/platform/brand" },
      { label: "View pricing", href: "/pricing" },
    ],
    followUps: [
      "Do I get a branded mobile app?",
      "How does course migration work?",
    ],
  },
  {
    id: "mobile-app",
    title: "Mobile Apps (Android & iOS)",
    strongKeywords: ["app", "apps", "mobile", "android", "ios", "iphone"],
    keywords: ["play", "store", "offline", "download", "push", "branded"],
    phrases: ["mobile app", "play store", "app store", "branded app", "android and ios"],
    answer: () =>
      "Every plan includes the LMS Domain app for Android and iOS (with offline lesson downloads, push alerts, in-app purchases, and DRM screen-recording block). On Pro and Enterprise, we build and publish your own branded Android and iOS app under your academy name and logo.",
    links: [
      { label: "Explore mobile apps", href: "/platform/mobile-app" },
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
    ],
    followUps: [
      "How do you protect course videos with DRM?",
      "How much does the Pro plan cost?",
    ],
  },
  {
    id: "live-classes",
    title: "Live Classes & Batches",
    strongKeywords: ["zoom", "meet", "teams", "batch", "batches", "bootcamp"],
    keywords: ["live", "microsoft", "google", "class", "classes", "cohort", "recording", "recordings", "attendance", "schedule", "tutor", "1:1"],
    phrases: ["live class", "live classes", "google meet", "microsoft teams", "1:1 tutor", "batch schedule"],
    answer: () =>
      "Yes! Live classes via Zoom, Google Meet, and Microsoft Teams are included from Starter. Schedule classes per batch (morning/evening), log attendance automatically, send class reminders, and save recordings right back into the course. Growth and up also include cohort bootcamps and paid 1:1 tutor bookings.",
    links: [
      { label: "Teaching & batches", href: "/platform/teach" },
      { label: "Batch management", href: "/platform/manage" },
    ],
    followUps: [
      "Can learners take tests and get certificates?",
      "Are WhatsApp reminders included?",
    ],
  },
  {
    id: "courses-drip",
    title: "Courses & Drip Release",
    strongKeywords: ["drip", "ebook", "ebooks", "curriculum"],
    keywords: ["course", "courses", "video", "pdf", "lesson", "lessons", "recorded", "knowledge"],
    phrases: ["drip release", "recorded courses", "course builder", "knowledge base"],
    answer: () =>
      "Build structured courses with video, PDFs, rich text, and downloadable ebooks, and unlock lessons on a calendar or enrollment drip schedule. Growth and up also support SCORM/xAPI imports, a Knowledge Base, and learner community discussions.",
    links: [{ label: "Course builder", href: "/platform/teach" }],
    followUps: [
      "Can I run live classes & mock tests?",
      "How do you protect course videos with DRM?",
    ],
  },
  {
    id: "tests-certificates",
    title: "Tests, Assignments & Certificates",
    strongKeywords: ["mock", "certificate", "certificates", "assignment", "assignments"],
    keywords: ["test", "tests", "quiz", "quizzes", "exam", "exams", "question", "bank", "grade", "grading", "checkpoint", "ranking"],
    phrases: ["mock test", "mock tests", "question bank", "pdf certificate", "assignment grading"],
    answer: () =>
      "Yes! All plans include timed mock tests from your question banks, instant automated scoring, rankings, in-video quiz checkpoints, and automated branded PDF certificates upon completion. Written assignment uploads and manual instructor grading are included on Growth and up.",
    links: [{ label: "Assess & certify", href: "/platform/assess" }],
    followUps: [
      "Can I import SCORM or use webhooks?",
      "How do you protect course videos with DRM?",
    ],
  },
  {
    id: "payments-selling",
    title: "Payment Gateways, GST & Growth Tools",
    strongKeywords: ["razorpay", "paytm", "stripe", "doku", "gst", "affiliate", "affiliates"],
    keywords: ["payment", "payments", "gateway", "gateways", "upi", "invoice", "invoices", "b2b", "coupon", "coupons", "subscription", "subscriptions", "bundle", "bundles", "cart", "upsell", "offline"],
    phrases: ["payment gateway", "payment gateways", "gst invoice", "gst invoices", "b2b invoice", "abandoned cart", "offline payment"],
    answer: () =>
      "Accept payments globally or in INR via Razorpay, Paytm, Stripe, and DOKU with 0% commission. Starter includes promo coupons and B2C GST invoices. Growth and up add B2B GST invoices, offline payment approval, subscriptions, bundles, affiliate referrals, abandoned-cart recovery, and upsells.",
    links: [
      { label: "Selling & checkout", href: "/platform/sell" },
      { label: "View pricing", href: "/pricing" },
    ],
    followUps: [
      "How much does LMS Domain cost?",
      "Do you charge any sales commission?",
    ],
  },
  {
    id: "security",
    title: "Security, DRM & Data Ownership",
    strongKeywords: ["drm", "watermark", "watermarks", "piracy", "sso", "gdpr", "dpdp"],
    keywords: ["security", "secure", "protect", "protection", "encrypted", "screen", "recording", "device", "devices", "sharing", "rbac", "export", "csv", "hosting", "video", "videos"],
    phrases: ["protect course", "protect video", "screen recording", "device limit", "single sign", "data export", "video protection"],
    answer: () =>
      "Every plan includes DRM-encrypted video streaming, dynamic learner watermarks, a screen-recording block inside the mobile apps, TLS encryption, and one-click CSV data exports (DPDP & GDPR ready). Pro adds learner concurrent device limits, custom staff roles, and Single Sign-On (SSO).",
    links: [{ label: "Security & hosting", href: "/platform/security" }],
    followUps: [
      "Does Domie AI train on my course data?",
      "Do I get a branded mobile app?",
    ],
  },
  {
    id: "domie-ai",
    title: "Domie AI Features",
    strongKeywords: ["domie", "ai", "tutor", "helpdesk"],
    keywords: ["assistant", "draft", "analytics", "brief", "summary", "command", "tokens", "privacy", "train"],
    phrases: ["domie ai", "ai tutor", "ai tools", "5 million tokens", "train external models", "course data"],
    answer: () =>
      "Domie AI is included in Pro (5M tokens/month) and Enterprise (custom limit). It includes 4 tools: (1) HelpDesk AI tutor answering learners strictly from your own lessons, (2) Content Generator drafting titles, summaries & outcomes, (3) Prescriptive Analytics daily admin alerts, and (4) the ⌘K Admin Command Bar. Your course data never trains external AI models.",
    links: [
      { label: "Explore Domie AI", href: "/platform/ai" },
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
    ],
    followUps: [
      "How much does LMS Domain cost?",
      "Book a demo",
    ],
  },
  {
    id: "notifications-integrations",
    title: "Notifications, SCORM, API & Integrations",
    strongKeywords: ["whatsapp", "sms", "scorm", "xapi", "webhook", "webhooks", "zapier"],
    keywords: ["email", "notification", "notifications", "reminders", "api", "integration", "integrations", "import", "connect", "language", "languages"],
    phrases: ["whatsapp notification", "whatsapp reminders", "sms notification", "api and webhooks", "any language"],
    answer: () =>
      "Email and WhatsApp reminders are included on every plan (with SMS on Growth+). LMS Domain integrates with Zoom, Google Meet, Microsoft Teams, Razorpay, Paytm, Stripe, DOKU, Zapier, and supports SCORM/xAPI course imports plus REST APIs and webhooks on Growth and up. Your academy also works in any language.",
    links: [
      { label: "View integrations", href: "/integrations" },
      { label: "Manage & operations", href: "/platform/manage" },
    ],
    followUps: ["Can I run live classes & mock tests?", "Which payment gateways do you support?"],
  },
  {
    id: "migration-launch",
    title: "Setup, Migration & Launch Speed",
    strongKeywords: ["migrate", "migration", "onboarding"],
    keywords: ["transfer", "setup", "onboard", "launch", "fast", "developers", "technical"],
    phrases: ["how fast", "how long", "existing courses", "move my courses", "set it up"],
    answer: () =>
      "Most academies launch in days, not months — with no developers needed. Our team walks you through setup, helps move your existing courses and learners, connects your custom domain and payment gateway, and trains your staff. Full done-for-you migration is included free on Enterprise.",
    links: [
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
      { label: "Custom LMS & migration", href: "/custom-lms" },
    ],
    followUps: [
      "Is there a free trial?",
      "Book a demo",
    ],
  },
  {
    id: "audiences",
    title: "Who LMS Domain Is Built For",
    strongKeywords: ["coaching", "ielts", "pte"],
    keywords: ["institute", "institutes", "language", "solo", "educator", "creator", "corporate", "training", "company", "branch", "branches"],
    phrases: ["who is it for", "coaching institute", "language academy", "solo educator", "training company"],
    answer: () =>
      "LMS Domain is built for coaching institutes (morning/evening batches & mock tests), language & test-prep academies (IELTS/PTE speaking & live doubt sessions), training companies (corporate cohort bootcamps & B2B invoicing), solo educators, and multi-branch institutes (Enterprise).",
    links: [
      { label: "Coaching institutes", href: "/solutions/coaching-institutes" },
      { label: "See customers", href: "/customers" },
    ],
    followUps: [
      "How much does LMS Domain cost?",
      "Book a demo",
    ],
  },
  {
    id: "demo-contact-support",
    title: "Demo, Support & Contact",
    strongKeywords: ["demo", "walkthrough", "techiegram", "support"],
    keywords: ["book", "call", "contact", "talk", "human", "team", "help", "phone", "email", "sla"],
    phrases: ["book a demo", "talk to team", "contact support", "phone number", "customer support"],
    answer: () =>
      `You can book a free 20-minute live walkthrough where we show LMS Domain using your own course structure. Support starts with email & in-app messaging on Starter, adds live chat on Growth, priority support on Pro, and a dedicated account manager + 99.9% uptime SLA on Enterprise.\n\nDirect contact: ${defaultContactDetails.email} · ${defaultContactDetails.phone} (built by ${entity.facts.company} in India).`,
    links: [
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
      { label: "Contact page", href: "/contact" },
    ],
    followUps: [
      "How fast can we launch?",
      "Is there a free trial?",
    ],
  },
  {
    id: "overview",
    title: "About LMS Domain",
    strongKeywords: ["overview", "features"],
    keywords: ["feature", "include", "includes", "included", "platform", "everything", "explain", "summary"],
    phrases: [
      "what is lms domain",
      "what does lms domain do",
      "what features",
      "all features",
      "how does it work",
    ],
    answer: () =>
      "LMS Domain is an all-in-one white-label LMS to teach, test, sell, and grow your academy under your own brand & domain. It includes recorded courses with drip schedules, live classes (Zoom/Meet/Teams), timed mock tests & certificates, DRM video security, mobile apps, 0% commission checkout (Razorpay/Paytm/Stripe/DOKU), and Domie AI on Pro.",
    links: [
      { label: "Explore all features", href: "/platform" },
      { label: "Compare plans", href: "/pricing" },
    ],
    followUps: [
      "How much does LMS Domain cost?",
      "Do I get a branded mobile app?",
      "How fast can we launch?",
    ],
  },
  {
    id: "roadmap",
    title: "Product Roadmap",
    strongKeywords: ["roadmap"],
    keywords: ["upcoming", "future", "planned"],
    phrases: ["coming soon", "product roadmap"],
    answer: () =>
      "You can check our public Product Roadmap for upcoming capabilities currently in development, or tell our team what your academy needs during a quick demo.",
    links: [
      { label: "View product roadmap", href: "/roadmap" },
      { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
    ],
    followUps: ["What features are included?", "Book a demo"],
  },
];

const GREETINGS = new Set(["hi", "hello", "hey", "hii", "hiii", "hola", "namaste", "good morning", "good afternoon", "good evening", "yo"]);
const THANKS = new Set(["thanks", "thank you", "thank", "ty", "thx", "awesome", "great", "ok", "okay", "cool", "got it"]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9:]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function answerDomieQuestion(
  rawQuery: string,
  options?: {
    currency?: PricingCurrency;
    pricing?: PricingV2Data;
  }
): DomieReply {
  const currency = options?.currency ?? "INR";
  const pricing = options?.pricing ?? DEFAULT_PRICING_V2;
  const cleaned = rawQuery.trim();
  const lower = cleaned.toLowerCase().replace(/[!?.,]+$/g, "").trim();

  if (!lower) {
    return {
      id: "empty",
      answer: "Ask me anything about LMS Domain — pricing plans, 0% commission, live classes, mobile apps, DRM security, or Domie AI.",
      followUps: DOMIE_STARTER_QUESTIONS.slice(0, 3),
      matched: true,
    };
  }

  if (GREETINGS.has(lower)) {
    return {
      id: "greeting",
      answer:
        "Hi! I'm Domie, your LMS Domain assistant. Ask me about pricing plans, custom domains, branded mobile apps, live classes, DRM security, or how fast you can launch.",
      followUps: DOMIE_STARTER_QUESTIONS.slice(0, 4),
      matched: true,
    };
  }

  if (THANKS.has(lower)) {
    return {
      id: "thanks",
      answer:
        "Happy to help! If you'd like to see LMS Domain with your own course structure, you can book a free 20-minute demo anytime.",
      links: [
        { label: "Book a 20-min demo", href: "#demo", isDemoTrigger: true },
        { label: "Explore pricing", href: "/pricing" },
      ],
      followUps: ["How fast can we launch?", "Is there a free trial?"],
      matched: true,
    };
  }

  const tokens = tokenize(lower);
  let bestEntry: QaEntry | null = null;
  let bestScore = 0;

  for (const entry of QA_ENTRIES) {
    let score = 0;

    for (const phrase of entry.phrases) {
      if (lower.includes(phrase)) {
        score += 7;
      }
    }

    const strongSet = new Set(entry.strongKeywords);
    const kwSet = new Set(entry.keywords);

    for (const token of tokens) {
      if (strongSet.has(token)) {
        score += 5;
      } else if (kwSet.has(token)) {
        score += 2;
      } else if (token.length >= 4) {
        const prefixStrong = entry.strongKeywords.some(
          (kw) => kw.length >= 4 && (kw.startsWith(token) || token.startsWith(kw))
        );
        if (prefixStrong) {
          score += 3;
        } else {
          const prefixWeak = entry.keywords.some(
            (kw) => kw.length >= 4 && (kw.startsWith(token) || token.startsWith(kw))
          );
          if (prefixWeak) score += 1;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 4) {
    let text = bestEntry.answer({ currency, pricing });
    if (mentionsNotLive(text)) {
      text =
        "Let our team walk you through exact availability for your academy in a quick 20-minute demo or over email.";
    }
    return {
      id: bestEntry.id,
      answer: text,
      links: bestEntry.links,
      followUps: bestEntry.followUps,
      matched: true,
    };
  }

  return {
    id: "fallback",
    answer: `I don't have a specific instant answer for "${cleaned}" — I'm trained specifically on LMS Domain features, plans, live classes, mobile apps, payments, and setup.\n\nYou can pick a quick question below, or send your question directly to our team (${defaultContactDetails.email} · ${defaultContactDetails.phone}).`,
    links: [
      { label: "Ask our team / Book demo", href: "#demo", isDemoTrigger: true },
      { label: "Contact page", href: "/contact" },
    ],
    followUps: [
      "How much does LMS Domain cost?",
      "Do you charge any sales commission?",
      "Can I run live classes & mock tests?",
    ],
    matched: false,
  };
}
