"use client";

import React from "react";
import { Check, ArrowRight } from "lucide-react";
import type { BillingPeriodId } from "@/types/content";
import type { PricingPlanV2, PricingCurrency, ComparisonRowV2 } from "@/config/pricing";

interface CustomPlanCardProps {
  plan: PricingPlanV2;
  currency: PricingCurrency;
  period: BillingPeriodId;
  /** The priced plan just before this one (for "Everything in Pro, plus:") */
  previousPlan?: PricingPlanV2;
  /** Priced plans, last first: used when previousPlan has no comparison column */
  pricedPlans?: PricingPlanV2[];
  comparison: ComparisonRowV2[];
  onRequestDemo: (planName: string, planSlug: string, billing: BillingPeriodId, currency: PricingCurrency) => void;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** One comparison row as a readable line: "Uptime: 99.9% SLA", "Domie AI ... with a custom limit". */
function rowLine(label: string, value: string): string {
  const v = value.trim();
  if (/^custom\b/i.test(v)) return `${label} with a ${v.toLowerCase()}`;
  if (v.split(/\s+/).length >= 3) return v; // the value says it on its own ("Dedicated account manager & SLA")
  const words = label.split(/\s+/);
  const last = words[words.length - 1];
  if (words.length > 1 && norm(v).endsWith(norm(last))) return `${words.slice(0, -1).join(" ")}: ${v}`;
  return `${label}: ${v}`;
}

/**
 * The second list on the detailed card. Typed in Admin > Pricing ("More details"),
 * else taken from the comparison table: rows where this plan differs from the plan before it.
 * Only what the comparison table already says, so the card never claims more than the table.
 */
function moreDetailsOf(
  plan: PricingPlanV2,
  previous: PricingPlanV2 | undefined,
  comparison: ComparisonRowV2[],
  basisOf?: PricingPlanV2[]
): string[] {
  if (plan.moreFeatures && plan.moreFeatures.length) return plan.moreFeatures;

  // Compare with the last plan before it that has a column in the comparison table
  // (a newly added plan may not have one yet)
  const hasColumn = (p?: PricingPlanV2) => Boolean(p && comparison.some((r) => r.values?.[p.slug] !== undefined));
  if (previous && !hasColumn(previous)) previous = basisOf?.find(hasColumn);

  const featureKeys = plan.features.map(norm);
  const customLimits: string[] = [];
  const lines: string[] = [];

  for (const row of comparison) {
    const mine = row.values?.[plan.slug];
    const before = previous ? row.values?.[previous.slug] : undefined;
    if (mine === undefined || mine === false || mine === "" || mine === before) continue;

    if (typeof mine === "string" && norm(mine) === "custom") {
      customLimits.push(row.label.toLowerCase());
      continue;
    }
    if (mine === true) {
      const key = norm(row.label);
      if (featureKeys.some((f) => f === key || key.includes(f) || f.includes(key))) continue; // already a key feature
      lines.push(row.label);
      continue;
    }
    lines.push(rowLine(row.label, String(mine)));
  }

  if (customLimits.length) {
    const list =
      customLimits.length === 1
        ? customLimits[0]
        : `${customLimits.slice(0, -1).join(", ")} and ${customLimits[customLimits.length - 1]}`;
    lines.unshift(`Limits set to your size: ${list}`);
  }
  return lines.slice(0, 8);
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-3.5">
      {items.map((feat, i) => (
        <li key={i} className="flex items-start gap-2.5 text-[14.5px] leading-[1.45] text-[#E4E2EE]">
          <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#6C4BFF] text-white">
            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
          </span>
          <span>{feat}</span>
        </li>
      ))}
    </ul>
  );
}

/** Moving background: drifting light, a panning dot pattern and a light sweeping along the top edge. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0B0A12_0%,#120E24_55%,#1A1240_100%)]" />
      <div className="cc-light cc-light-1 -right-24 -top-32 h-[420px] w-[520px] bg-[#5B3BF0] opacity-[0.45]" />
      <div className="cc-light cc-light-2 -bottom-40 -left-24 h-[380px] w-[460px] bg-[#2F5BFF] opacity-[0.28]" />
      <div className="cc-light cc-light-3 left-[45%] top-[30%] h-[260px] w-[320px] bg-[#8B5CF6]" />
      <div className="cc-dots absolute inset-0" />
      {/* keep the text side calm */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_50%,rgba(11,10,18,0.55)_0%,transparent_60%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/10">
        <div className="cc-sweep h-px w-1/2" />
      </div>
    </div>
  );
}

/**
 * A plan switched to "Custom Plan" in Admin > Pricing (e.g. Enterprise), shown as a
 * detailed wide dark card under the plan cards.
 */
export function CustomPlanCard({ plan, currency, period, previousPlan, pricedPlans, comparison, onRequestDemo }: CustomPlanCardProps) {
  const intro =
    plan.details ||
    plan.tagline ||
    (plan.audience ? `For ${plan.audience.charAt(0).toLowerCase()}${plan.audience.slice(1)}` : "");
  const more = moreDetailsOf(plan, previousPlan, comparison, pricedPlans ? [...pricedPlans].reverse() : undefined);
  const featuresTitle = plan.includesPrevious && previousPlan ? `Everything in ${previousPlan.name}, plus:` : "Key features:";

  return (
    <div
      id={`plan-${plan.slug}`}
      className="rv-v4 relative isolate scroll-mt-28 overflow-hidden rounded-[28px] p-6 font-sans text-white ring-1 ring-white/10 shadow-[0_1px_2px_rgba(16,16,24,0.1),0_40px_80px_-36px_rgba(19,15,38,0.75)] sm:p-8 lg:p-10"
    >
      <Backdrop />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        {/* Name, description, price, button */}
        <div className="flex flex-col">
          <p className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#C9BFFF]">
            Custom plan
          </p>
          <h3 className="mt-4 font-urbanist text-[32px] font-semibold tracking-[-0.015em] text-white">{plan.name}</h3>
          {intro && <p className="mt-2 max-w-[44ch] text-[15px] leading-[1.6] text-[#B9B6C8]">{intro}</p>}

          <div className="mt-6">
            <span className="block bg-gradient-to-r from-white via-[#E4DEFF] to-[#A78BFA] bg-clip-text font-urbanist text-[44px] font-semibold leading-none tracking-[-0.035em] text-transparent">
              Custom
            </span>
            <span className="mt-2 block text-[13px] text-[#A09CB3]">Priced for your academy</span>
          </div>

          <button
            type="button"
            onClick={() => onRequestDemo(plan.name, plan.slug, period, currency)}
            className="group mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-7 text-[14.5px] font-semibold text-[#0A0A0B] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)] transition-colors hover:bg-[#F1EDFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto sm:self-start"
          >
            Talk to sales
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a href="#compare" className="mt-4 text-[13px] font-semibold text-[#C9BFFF] hover:text-white hover:underline sm:self-start">
            Compare {plan.name} with other plans
          </a>
        </div>

        {/* Two lists of details */}
        <div className="grid gap-8 border-t border-white/10 pt-6 sm:grid-cols-2 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-1">
          {plan.features.length > 0 && (
            <div>
              <p className="text-[13px] font-semibold text-white">{featuresTitle}</p>
              <Bullets items={plan.features} />
            </div>
          )}
          {more.length > 0 && (
            <div>
              <p className="text-[13px] font-semibold text-white">Also included:</p>
              <Bullets items={more} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomPlanCard;
