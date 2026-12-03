"use client";

import React from "react";
import { Check, ArrowRight } from "lucide-react";
import type { BillingPeriodId } from "@/types/content";
import type { PricingPlanV2, PricingCurrency } from "@/config/pricing";

interface CustomPlanCardProps {
  plan: PricingPlanV2;
  currency: PricingCurrency;
  period: BillingPeriodId;
  previousPlanName?: string;
  onRequestDemo: (planName: string, planSlug: string, billing: BillingPeriodId, currency: PricingCurrency) => void;
}

/**
 * A plan switched to "Custom Plan" in Admin > Pricing (e.g. Enterprise).
 * Shown as its own wide card under the priced plans, so the row of priced
 * plans can be 3 or 4 cards without the custom one squeezing in.
 */
export function CustomPlanCard({ plan, currency, period, previousPlanName, onRequestDemo }: CustomPlanCardProps) {
  const features = plan.features.slice(0, 8);
  const intro = plan.tagline || (plan.audience ? `For ${plan.audience.charAt(0).toLowerCase()}${plan.audience.slice(1)}` : "");

  return (
    <div className="rv-v4 relative isolate overflow-hidden rounded-[28px] border border-[#E4DEFF] bg-[linear-gradient(120deg,#FFFFFF_0%,#FAF8FF_55%,#F1EDFF_100%)] p-6 font-sans shadow-[0_1px_2px_rgba(16,16,24,0.04),0_20px_44px_-30px_rgba(16,16,24,0.3)] sm:p-8 lg:p-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        {/* Name, who it's for, price, button */}
        <div className="flex flex-col">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6C4BFF]">Custom plan</p>
          <h3 className="mt-2 font-urbanist text-[28px] font-semibold tracking-[-0.015em] text-[#0A0A0B]">{plan.name}</h3>
          {intro && <p className="mt-2 max-w-[42ch] text-[15px] leading-[1.55] text-[#52525B]">{intro}</p>}

          <div className="mt-6">
            <span className="block font-urbanist text-[40px] font-semibold leading-none tracking-[-0.035em] text-[#0A0A0B]">Custom</span>
            <span className="mt-2 block text-[13px] text-[#71717A]">Priced for your academy, with limits set to your size</span>
          </div>

          <button
            type="button"
            onClick={() => onRequestDemo(plan.name, plan.slug, period, currency)}
            className="group mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0A0A0B] px-7 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6C4BFF] sm:w-auto sm:self-start"
          >
            Talk to sales
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* What's included */}
        {features.length > 0 && (
          <div className="border-t border-[#E4DEFF] pt-6 lg:self-center lg:border-l lg:border-t-0 lg:py-2 lg:pl-12">
            <p className="text-[13px] font-semibold text-[#0A0A0B]">
              {plan.includesPrevious && previousPlanName ? `Everything in ${previousPlanName}, plus:` : "Key features:"}
            </p>
            <ul className="mt-4 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
              {features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-[#3F3F46]">
                  <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#EDE9FF] text-[#6C4BFF]">
                    <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            {plan.features.length > features.length && (
              <a href="#compare" className="mt-4 inline-block text-[13px] font-semibold text-[#6C4BFF] hover:underline">
                See everything in {plan.name}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomPlanCard;
