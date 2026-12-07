"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrandMark, LmsDomainMark, isBrand } from "@/components/brand/PartnerMarks";
import type { DirectoryItem } from "@/content/integrations";
import { PLAN_LABEL } from "@/content/integrations-editable";
import { cn } from "@/lib/utils";
import { Container } from "./primitives";

interface KeySlot {
  name: string;
  row: number;
  col: number;
  edge?: boolean;
  hideMobile?: boolean;
  featuredOrder?: number;
}

/* 20 curated integration keycap slots arranged around the center LMS Domain hub (row 1, col 3).
   Every slot resolves dynamically against live items in `directory` (Admin > Website > Integrations). */
const KEY_SLOTS: KeySlot[] = [
  // Row 0 (7 cols)
  { name: "YouTube", row: 0, col: 0, edge: true },
  { name: "Google Meet", row: 0, col: 1, featuredOrder: 5 },
  { name: "Zoom", row: 0, col: 2, featuredOrder: 0 },
  { name: "Microsoft Teams", row: 0, col: 3 },
  { name: "Razorpay", row: 0, col: 4, featuredOrder: 1 },
  { name: "Stripe", row: 0, col: 5, featuredOrder: 4 },
  { name: "Vimeo", row: 0, col: 6, edge: true },
  // Row 1 (cols 0..2, center hub at col 3, cols 4..6)
  { name: "Mailgun", row: 1, col: 0, edge: true, hideMobile: true },
  { name: "Paytm", row: 1, col: 1 },
  { name: "WhatsApp Business", row: 1, col: 2, featuredOrder: 2 },
  // Center hub sits at (1, 3)
  { name: "Zapier", row: 1, col: 4, featuredOrder: 3 },
  { name: "Cloudflare Stream", row: 1, col: 5, featuredOrder: 6 },
  { name: "Twilio SMS", row: 1, col: 6, edge: true, hideMobile: true },
  // Row 2 (7 cols)
  { name: "Brevo", row: 2, col: 0, edge: true, hideMobile: true },
  { name: "DOKU", row: 2, col: 1 },
  { name: "SendGrid", row: 2, col: 2 },
  { name: "Push notifications", row: 2, col: 3, featuredOrder: 7 },
  { name: "Google login", row: 2, col: 4 },
  { name: "AWS video", row: 2, col: 5 },
  { name: "OpenAI", row: 2, col: 6, edge: true, hideMobile: true },
];

interface ResolvedKey {
  slot: KeySlot;
  item: DirectoryItem;
  distance: number;
}

/* Homepage: Architectural Keycap Wall (Raycast / Resend / Clerk style) with Motion ripple entrance,
   gliding active focus ring (`layoutId`), ambient pulse wave, and live tool readout below. */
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

  const { keys, featuredKeys, totalLive } = useMemo(() => {
    const liveItems = items.filter((x) => x.live);
    const liveBranded = liveItems.filter((x) => isBrand(x.logo));
    const usedNames = new Set<string>();

    const resolved: ResolvedKey[] = [];
    for (const slot of KEY_SLOTS) {
      let match = liveBranded.find((x) => x.name === slot.name && !usedNames.has(x.name));
      if (!match) {
        match = liveBranded.find((x) => !usedNames.has(x.name));
      }
      if (match) {
        usedNames.add(match.name);
        const distance = Math.abs(slot.col - 3) + Math.abs(slot.row - 1);
        resolved.push({ slot, item: match, distance });
      }
    }

    const featured = resolved
      .filter((k) => typeof k.slot.featuredOrder === "number")
      .sort((a, b) => (a.slot.featuredOrder ?? 99) - (b.slot.featuredOrder ?? 99));

    return {
      keys: resolved,
      featuredKeys: featured.length ? featured : resolved.slice(0, 6),
      totalLive: liveItems.length,
    };
  }, [items]);

  const [activeName, setActiveName] = useState<string>(() => featuredKeys[0]?.item.name || "");
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (!activeName && featuredKeys[0]) {
      setActiveName(featuredKeys[0].item.name);
    }
  }, [activeName, featuredKeys]);

  // Ambient cycle across featured core keycaps until visitor hovers/focuses/clicks
  useEffect(() => {
    if (prefersReduced || userInteracted || featuredKeys.length <= 1) return;

    const timer = setInterval(() => {
      setActiveName((prev) => {
        const idx = featuredKeys.findIndex((k) => k.item.name === prev);
        const next = featuredKeys[(idx + 1) % featuredKeys.length];
        return next ? next.item.name : prev;
      });
    }, 3200);

    return () => clearInterval(timer);
  }, [prefersReduced, userInteracted, featuredKeys]);

  if (keys.length < 6) return null;

  const activeItem =
    keys.find((k) => k.item.name === activeName)?.item || featuredKeys[0]?.item || keys[0].item;

  const handleSelect = (name: string) => {
    setUserInteracted(true);
    setActiveName(name);
  };

  // Split around center slot (index 10 = right after WhatsApp Business at row 1, col 2)
  const beforeHub = keys.slice(0, 10);
  const afterHub = keys.slice(10);

  const renderKeycap = (k: ResolvedKey) => {
    const isActive = activeItem.name === k.item.name;
    const isEdge = Boolean(k.slot.edge);
    const delay = prefersReduced ? 0 : 0.04 + k.distance * 0.055;

    return (
      <motion.button
        key={k.item.name}
        type="button"
        aria-label={`${k.item.name}: ${k.item.text}`}
        aria-pressed={isActive}
        onMouseEnter={() => handleSelect(k.item.name)}
        onFocus={() => handleSelect(k.item.name)}
        onClick={() => handleSelect(k.item.name)}
        initial={prefersReduced ? false : { opacity: 0, scale: 0.86, y: 10 }}
        whileInView={{
          opacity: isEdge && !isActive ? 0.55 : 1,
          scale: 1,
          y: 0,
        }}
        viewport={{ once: true, amount: 0.2 }}
        whileHover={
          prefersReduced
            ? undefined
            : {
                y: -4,
                scale: 1.05,
                opacity: 1,
                transition: { type: "spring", stiffness: 420, damping: 22, delay: 0 },
              }
        }
        whileTap={
          prefersReduced
            ? undefined
            : {
                scale: 0.96,
                transition: { type: "spring", stiffness: 420, damping: 24, delay: 0 },
              }
        }
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 24,
          delay,
        }}
        className={cn(
          "group relative mx-auto h-[68px] w-[68px] place-items-center rounded-[20px] border bg-white transition-colors duration-200 cursor-pointer sm:h-[82px] sm:w-[82px] sm:rounded-[22px]",
          k.slot.hideMobile ? "hidden md:grid" : "grid",
          isActive
            ? "border-[#6C4BFF] bg-white shadow-[0_16px_32px_-12px_rgba(108,75,255,0.34),inset_0_-2px_0_rgba(108,75,255,0.08)] z-10"
            : isEdge
            ? "border-[#ECECF2] bg-[#FAFAFC] shadow-[0_2px_6px_rgba(16,16,24,0.03)] hover:border-[#D4CBFF] hover:bg-white"
            : "border-[#E8E8EE] shadow-[0_2px_4px_rgba(16,16,24,0.04),0_12px_24px_-12px_rgba(16,16,24,0.14),inset_0_-2px_0_rgba(0,0,0,0.03)] hover:border-[#C7BFFF]"
        )}
      >
        {/* Shared animated focus ring that glides across keys */}
        {isActive && (
          <motion.span
            layoutId={prefersReduced ? undefined : "active-keycap-ring"}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[4px] rounded-[23px] ring-2 ring-[#6C4BFF]/25 sm:rounded-[25px]"
          />
        )}

        {isBrand(k.item.logo) && (
          <BrandMark
            name={k.item.logo}
            size={40}
            className="h-[34px] w-[34px] sm:h-[42px] sm:w-[42px]"
          />
        )}
      </motion.button>
    );
  };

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
          <p className="mx-auto mt-3 max-w-[540px] text-[15.5px] leading-[1.6] text-[#52525B]">
            Connect your classrooms, payment gateways, WhatsApp and video hosting in minutes — on every plan.
          </p>
        </div>

        {/* Architectural Keycap Wall */}
        <div
          onMouseLeave={() => setUserInteracted(false)}
          className="relative mx-auto mt-10 max-w-[820px] px-2 py-6 sm:px-6 sm:py-8"
        >
          {/* Faint Architectural Grid Backdrop with Radial Fade Mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(232,232,240,0.85) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,232,240,0.85) 1px, transparent 1px)",
              backgroundSize: "106px 106px",
              backgroundPosition: "center center",
              WebkitMaskImage:
                "radial-gradient(ellipse 84% 80% at 50% 50%, #000 52%, transparent 100%)",
              maskImage:
                "radial-gradient(ellipse 84% 80% at 50% 50%, #000 52%, transparent 100%)",
            }}
          />

          {/* Ambient Breathing Violet Halo + Expanding Radar Pulse Wave behind Center Hub */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(108,75,255,0.14),transparent_68%)]" />
            {!prefersReduced && (
              <motion.span
                initial={{ scale: 0.7, opacity: 0.35 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute left-1/2 top-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-[32px] border border-[#6C4BFF]/35"
              />
            )}
          </div>

          {/* Keycap Matrix: 4x4 + hub on mobile, 7x3 symmetric around center hub on md+ */}
          <div className="relative z-10 grid grid-cols-4 items-center gap-3.5 sm:gap-5 md:grid-cols-7">
            {beforeHub.map(renderKeycap)}

            {/* Center Dark LMS Domain Hub Keycap */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.78 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
              className="order-first col-span-4 mb-2 flex justify-center md:order-none md:col-span-1 md:mb-0"
            >
              <div className="relative grid h-[78px] w-[78px] place-items-center rounded-[22px] border-[1.5px] border-[rgba(123,92,255,0.55)] bg-[#0B0A12] shadow-[0_20px_44px_-12px_rgba(108,75,255,0.55),0_0_0_8px_rgba(108,75,255,0.08)] sm:h-[90px] sm:w-[90px] sm:rounded-[26px]">
                {!prefersReduced && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ opacity: [0.35, 0.75, 0.35] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                    className="pointer-events-none absolute -inset-1 rounded-[25px] bg-[radial-gradient(circle,rgba(123,92,255,0.32),transparent_70%)] blur-md sm:rounded-[29px]"
                  />
                )}
                <LmsDomainMark size={42} className="relative z-10" />
              </div>
            </motion.div>

            {afterHub.map(renderKeycap)}
          </div>
        </div>

        {/* Clean Readout Bar Below Keycap Wall (Zero tile overlap) */}
        <div className="mx-auto mt-6 max-w-[580px]">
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
                    <span className="rounded-full bg-white border border-[#E8E8EF] px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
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
