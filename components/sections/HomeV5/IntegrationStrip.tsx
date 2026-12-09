"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandMark, isBrand } from "@/components/brand/PartnerMarks";
import type { DirectoryItem } from "@/content/integrations";
import { PLAN_LABEL } from "@/content/integrations-editable";
import { cn } from "@/lib/utils";
import { Container } from "./primitives";

interface RowSpec {
  id: string;
  direction: "left" | "right";
  durationSec: number;
  categories: string[];
}

/* Two balanced counter-moving keycap pill rows (distinct speeds & opposite directions):
   - Row 1 (Left, 58s): Live classrooms, Top AI providers, Video, Sign-in/SSO, Course content & Developers
   - Row 2 (Right, 68s): Payment gateways (Razorpay, Cashfree, Paytm, Stripe, Apple Pay...), WhatsApp/SMS & Email */
const ROW_SPECS: RowSpec[] = [
  {
    id: "row-1",
    direction: "left",
    durationSec: 58,
    categories: [
      "Live classes",
      "AI",
      "Video",
      "Sign-in and SSO",
      "Course content",
      "Automation and developers",
      "Apps and notifications",
      "Marketing and analytics",
    ],
  },
  {
    id: "row-2",
    direction: "right",
    durationSec: 68,
    categories: ["Payments", "WhatsApp and SMS", "Email"],
  },
];

/* Homepage: 2-Row Counter-Moving Architectural Integration Wall with original brand marks,
   live names & categories, pause-on-hover per row, and interactive detail readout bar. */
export function IntegrationStrip({
  items,
  eyebrow,
  title,
  linkLabel,
}: {
  items: DirectoryItem[];
  eyebrow: string;
  title: string;
  linkLabel: string;
}) {
  const prefersReduced = useReducedMotion();

  const { rows, allBranded, totalLive } = useMemo(() => {
    const liveItems = items.filter((x) => x.live);
    const liveBranded = liveItems.filter((x) => isBrand(x.logo));
    const usedInRows = new Set<string>();
    const seenLogos = new Set<string>();

    const builtRows = ROW_SPECS.map((spec) => {
      const rowItems: DirectoryItem[] = [];

      for (const item of liveBranded) {
        if (!spec.categories.includes(item.category)) continue;
        if (usedInRows.has(item.name) || seenLogos.has(item.logo)) continue;
        usedInRows.add(item.name);
        seenLogos.add(item.logo);
        rowItems.push(item);
      }
      return { ...spec, items: rowItems };
    });

    // Distribute any uncategorized unique-logo live integrations evenly
    const leftovers = liveBranded.filter(
      (item) => !usedInRows.has(item.name) && !seenLogos.has(item.logo)
    );
    leftovers.forEach((item, idx) => {
      const target = builtRows[idx % builtRows.length];
      seenLogos.add(item.logo);
      target.items.push(item);
    });

    return {
      rows: builtRows.filter((r) => r.items.length > 0),
      allBranded: liveBranded,
      totalLive: liveItems.length,
    };
  }, [items]);

  const spotlightQueue = useMemo(() => {
    const preferred = [
      "Zoom",
      "Razorpay",
      "Cashfree",
      "Anthropic Claude",
      "Google Gemini",
      "WhatsApp Business",
      "Stripe",
      "OpenAI",
      "Zapier",
    ];
    const picked = preferred
      .map((name) => allBranded.find((x) => x.name === name))
      .filter((x): x is DirectoryItem => Boolean(x));
    return picked.length ? picked : allBranded.slice(0, 8);
  }, [allBranded]);

  const [activeName, setActiveName] = useState<string>(() => spotlightQueue[0]?.name || "");
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (!activeName && spotlightQueue[0]) {
      setActiveName(spotlightQueue[0].name);
    }
  }, [activeName, spotlightQueue]);

  useEffect(() => {
    if (prefersReduced || userInteracted || spotlightQueue.length <= 1) return;

    const timer = setInterval(() => {
      setActiveName((prev) => {
        const idx = spotlightQueue.findIndex((x) => x.name === prev);
        const next = spotlightQueue[(idx + 1) % spotlightQueue.length];
        return next ? next.name : prev;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [prefersReduced, userInteracted, spotlightQueue]);

  if (allBranded.length < 6) return null;

  const activeItem =
    allBranded.find((x) => x.name === activeName) || spotlightQueue[0] || allBranded[0];

  const handleSelect = (name: string) => {
    setUserInteracted(true);
    setActiveName(name);
  };

  const renderKeycapTrack = (row: (typeof rows)[number], hidden: boolean) =>
    row.items.map((item) => {
      const isActive = !hidden && activeItem?.name === item.name;

      return (
        <li
          key={`${hidden ? "dup" : "pri"}-${row.id}-${item.name}`}
          aria-hidden={hidden || undefined}
          className="shrink-0 pr-3 sm:pr-4"
        >
          <button
            type="button"
            tabIndex={hidden ? -1 : undefined}
            title={item.name}
            aria-label={hidden ? undefined : `${item.name}: ${item.text}`}
            aria-pressed={hidden ? undefined : isActive}
            onMouseEnter={() => handleSelect(item.name)}
            onFocus={() => handleSelect(item.name)}
            onClick={() => handleSelect(item.name)}
            className={cn(
              "group relative flex items-center gap-3 rounded-[18px] border bg-white/95 px-3.5 py-2.5 text-left transition-all duration-200 cursor-pointer sm:px-4 sm:py-3 sm:rounded-[20px]",
              "hover:-translate-y-0.5 active:scale-[0.98]",
              isActive
                ? "border-[#6C4BFF] ring-3 ring-[#6C4BFF]/16 shadow-[0_14px_28px_-12px_rgba(108,75,255,0.3)]"
                : "border-[#E8E8EE] shadow-[0_2px_4px_rgba(16,16,24,0.03),0_10px_20px_-14px_rgba(16,16,24,0.12),inset_0_-1.5px_0_rgba(0,0,0,0.025)] hover:border-[#C7BFFF]"
            )}
          >
            {isBrand(item.logo) && (
              <BrandMark
                name={item.logo}
                size={36}
                className="h-[32px] w-[32px] sm:h-[36px] sm:w-[36px]"
              />
            )}
            <span className="min-w-0 whitespace-nowrap pr-0.5">
              <span className="block font-urbanist text-[14px] font-semibold leading-tight text-[#0A0A0B] sm:text-[14.5px]">
                {item.name}
              </span>
              <span className="mt-0.5 block text-[11px] font-medium leading-tight text-[#71717A]">
                {item.category}
              </span>
            </span>
          </button>
        </li>
      );
    });

  return (
    <section
      aria-labelledby="integrations-strip-title"
      className="bg-white py-[clamp(64px,8vw,108px)]"
    >
      <Container>
        <div className="text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#6C4BFF]">
            {eyebrow}
          </p>
          <h2
            id="integrations-strip-title"
            className="mx-auto mt-3 max-w-[720px] font-urbanist text-[clamp(26px,3.6vw,42px)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0A0A0B] [text-wrap:balance]"
          >
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[15.5px] leading-[1.6] text-[#52525B]">
            Live classrooms, Indian &amp; global payment gateways, WhatsApp alerts and top AI models — connected in one place.
          </p>
        </div>

        {/* 2-Row Counter-Moving Integration Wall */}
        <motion.div
          onMouseLeave={() => setUserInteracted(false)}
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-10 max-w-[1140px] py-2 sm:py-3"
        >
          {/* Radially faded hairline grid backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(232,232,240,0.85) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,232,240,0.85) 1px, transparent 1px)",
              backgroundSize: "100px 100px",
              backgroundPosition: "center center",
              WebkitMaskImage:
                "radial-gradient(ellipse 84% 82% at 50% 50%, #000 54%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 84% 82% at 50% 50%, #000 54%, transparent 100%)",
            }}
          />

          {/* Soft ambient violet glow behind the 2 rows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(108,75,255,0.11),transparent_70%)]"
          />

          {/* 2 Differently Moving Rows (pauses per-row on hover/focus) */}
          <div className="relative z-10 flex flex-col gap-3.5 sm:gap-4">
            {rows.map((row) => (
              <div key={row.id} data-active="" className="logo-marquee overflow-hidden py-2">
                <ul
                  data-direction={row.direction === "right" ? "right" : undefined}
                  className="logo-marquee-track items-center"
                  style={
                    {
                      "--marquee-duration": `${row.durationSec}s`,
                    } as React.CSSProperties
                  }
                >
                  {renderKeycapTrack(row, false)}
                  {renderKeycapTrack(row, true)}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Animated Live Tool Readout Bar Below */}
        <div className="mx-auto mt-5 max-w-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.name}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="flex flex-col gap-3 rounded-[18px] border border-[#E8E8F0] bg-[#FAFAFC] px-4 py-3.5 text-left shadow-[0_6px_20px_-10px_rgba(16,16,24,0.1)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="flex items-start gap-3 min-w-0 sm:items-center">
                {isBrand(activeItem.logo) && <BrandMark name={activeItem.logo} size={34} />}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-urbanist text-[15.5px] font-semibold text-[#0A0A0B]">
                      {activeItem.name}
                    </span>
                    <span className="rounded-full border border-[#E8E8EF] bg-white px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
                      {activeItem.connect === "own" ? "Your own account" : "Built in"}
                    </span>
                    {activeItem.plan && PLAN_LABEL[activeItem.plan] && (
                      <span className="rounded-full bg-[#F1EDFF] px-2 py-0.5 text-[11px] font-semibold text-[#5B3FE6]">
                        {PLAN_LABEL[activeItem.plan]}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#52525B]">
                    {activeItem.text}
                  </p>
                </div>
              </div>

              {activeItem.page && (
                <Link
                  href={`/integrations/${activeItem.page}`}
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-[#E4E4EC] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#5B3FE6] transition-colors hover:border-[#6C4BFF] hover:bg-[#F1EDFF] sm:self-center"
                >
                  Details <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom CTA */}
        <div className="mt-7 text-center">
          <Link
            href="/integrations"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-5 py-2.5 text-[14.5px] font-semibold text-[#0A0A0B] transition-colors hover:border-[#0A0A0B]"
          >
            {linkLabel} ({totalLive}+) <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
