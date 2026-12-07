import Image from "next/image";
import { cn } from "@/lib/utils";
import BrandLogo from "@/components/brand/BrandLogo";

/*
 * Official logos for the services LMS Domain works with, plus our own marks.
 * Files live in /public/brands (each brand's official mark and colours).
 * Use these instead of coloured letter badges.
 */

export type BrandName =
  | "Zoom" | "Google Meet" | "Microsoft Teams" | "Stripe" | "Razorpay" | "Paytm" | "Cashfree" | "DOKU" | "Zapier" | "WhatsApp"
  | "YouTube" | "Vimeo" | "Twilio" | "MSG91" | "Fast2SMS" | "Textlocal"
  | "AWS" | "Amazon SES" | "SendGrid" | "Mailgun" | "Brevo" | "Cloudflare"
  | "Google" | "Microsoft" | "OpenID" | "Apple" | "Google Play"
  | "Apple Pay" | "Google Pay" | "Firebase"
  | "OpenAI" | "Anthropic" | "Claude" | "Google Gemini" | "Perplexity" | "Mistral AI" | "DeepSeek" | "Meta Llama" | "Hugging Face"
  | "Offline Payments" | "GST Invoices" | "Mobile OTP" | "SAML SSO" | "SCORM" | "xAPI" | "Public API" | "Webhooks" | "Custom Code";

const BRANDS: Record<BrandName, { src: string; tile?: boolean; inset?: number }> = {
  Zoom: { src: "/brands/zoom.svg" },
  "Google Meet": { src: "/brands/google-meet.svg", tile: true, inset: 0.18 },
  "Microsoft Teams": { src: "/brands/microsoft-teams.svg", tile: true, inset: 0.16 },
  Stripe: { src: "/brands/stripe.svg" },
  Zapier: { src: "/brands/zapier.svg" },
  DOKU: { src: "/brands/doku.svg" },
  WhatsApp: { src: "/brands/whatsapp.svg" },
  Textlocal: { src: "/brands/textlocal.svg" },
  // Marks without their own background sit on a white tile
  Razorpay: { src: "/brands/razorpay.svg", tile: true, inset: 0.22 },
  Paytm: { src: "/brands/paytm.svg", tile: true, inset: 0.1 },
  Cashfree: { src: "/brands/cashfree.svg", tile: true, inset: 0.18 },
  YouTube: { src: "/brands/youtube.svg", tile: true, inset: 0.2 },
  Vimeo: { src: "/brands/vimeo.svg", tile: true, inset: 0.2 },
  Twilio: { src: "/brands/twilio.svg", tile: true, inset: 0.2 },
  MSG91: { src: "/brands/msg91.svg", tile: true, inset: 0.18 },
  Fast2SMS: { src: "/brands/fast2sms.svg", tile: true, inset: 0.16 },
  AWS: { src: "/brands/aws.svg", tile: true, inset: 0.2 },
  "Amazon SES": { src: "/brands/amazon-ses.svg", tile: true, inset: 0.2 },
  SendGrid: { src: "/brands/sendgrid.svg", tile: true, inset: 0.2 },
  Mailgun: { src: "/brands/mailgun.svg", tile: true, inset: 0.2 },
  Brevo: { src: "/brands/brevo.svg", tile: true, inset: 0.2 },
  Cloudflare: { src: "/brands/cloudflare.svg", tile: true, inset: 0.18 },
  Google: { src: "/brands/google.svg", tile: true, inset: 0.22 },
  Microsoft: { src: "/brands/microsoft.svg", tile: true, inset: 0.2 },
  OpenID: { src: "/brands/openid.svg", tile: true, inset: 0.18 },
  Apple: { src: "/brands/apple.svg", tile: true, inset: 0.2 },
  "Google Play": { src: "/brands/google-play.svg", tile: true, inset: 0.2 },
  "Apple Pay": { src: "/brands/apple-pay.svg", tile: true, inset: 0.16 },
  "Google Pay": { src: "/brands/google-pay.svg", tile: true, inset: 0.16 },
  Firebase: { src: "/brands/firebase.svg", tile: true, inset: 0.2 },
  // Top AI API Providers
  OpenAI: { src: "/brands/openai.svg", tile: true, inset: 0.2 },
  Anthropic: { src: "/brands/anthropic.svg", tile: true, inset: 0.2 },
  Claude: { src: "/brands/claude.svg", tile: true, inset: 0.2 },
  "Google Gemini": { src: "/brands/google-gemini.svg", tile: true, inset: 0.2 },
  Perplexity: { src: "/brands/perplexity.svg", tile: true, inset: 0.2 },
  "Mistral AI": { src: "/brands/mistral.svg", tile: true, inset: 0.2 },
  DeepSeek: { src: "/brands/deepseek.svg", tile: true, inset: 0.18 },
  "Meta Llama": { src: "/brands/meta.svg", tile: true, inset: 0.18 },
  "Hugging Face": { src: "/brands/huggingface.svg", tile: true, inset: 0.18 },
  // Built-in capabilities
  "Offline Payments": { src: "/brands/offline-payments.svg", tile: true, inset: 0.2 },
  "GST Invoices": { src: "/brands/gst-invoices.svg", tile: true, inset: 0.2 },
  "Mobile OTP": { src: "/brands/mobile-otp.svg", tile: true, inset: 0.2 },
  "SAML SSO": { src: "/brands/saml-sso.svg", tile: true, inset: 0.2 },
  SCORM: { src: "/brands/scorm.svg", tile: true, inset: 0.2 },
  xAPI: { src: "/brands/xapi.svg", tile: true, inset: 0.2 },
  "Public API": { src: "/brands/public-api.svg", tile: true, inset: 0.2 },
  Webhooks: { src: "/brands/webhooks.svg", tile: true, inset: 0.2 },
  "Custom Code": { src: "/brands/custom-code.svg", tile: true, inset: 0.2 },
};

export const isBrand = (name: string): name is BrandName => name in BRANDS;

/** A brand's official mark, `size` px square. */
export function BrandMark({ name, size = 24, className, round = false }: { name: BrandName; size?: number; className?: string; round?: boolean }) {
  const b = BRANDS[name];
  const pad = !b.tile ? 0 : size < 18 ? 1 : Math.round(size * (b.inset ?? 0.15));
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden",
        b.tile && "bg-white ring-1 ring-inset ring-[#ECECF1]",
        round ? "rounded-full" : b.tile && "rounded-[22%]",
        className
      )}
      style={{ width: size, height: size, padding: pad }}
    >
      <Image src={b.src} alt={name} width={size} height={size} loading="eager" className="h-full w-full object-contain" />
    </span>
  );
}

/** The LMS Domain circle mark (the one set in Admin > Site identity). */
export function LmsDomainMark({ size = 24, className }: { size?: number; className?: string }) {
  return <BrandLogo variant="mark" height={size} className={cn("rounded-full", className)} />;
}

/** Domie, the AI assistant: the orb, cropped to a round avatar. */
export function DomieMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("relative inline-block shrink-0 overflow-hidden rounded-full bg-[#0B0820]", className)} style={{ width: size, height: size }}>
      <Image src="/images/domie/domie-orb-poster.webp" alt="Domie" fill sizes={`${size * 2}px`} className="scale-[1.7] object-cover" />
    </span>
  );
}
