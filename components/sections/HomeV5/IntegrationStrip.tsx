"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark, LmsDomainMark, isBrand } from "@/components/brand/PartnerMarks";
import type { DirectoryItem } from "@/content/integrations";
import { PLAN_LABEL } from "@/content/integrations-editable";
import { cn } from "@/lib/utils";
import { Container } from "./primitives";

type LaneId = "live" | "messages" | "payments" | "platform";

interface LaneConfig {
  id: LaneId;
  label: string;
  categories: string[];
  preferredOrder: string[];
  maxChips: number;
}

const LANES: LaneConfig[] = [
  {
    id: "live",
    label: "Live classrooms",
    categories: ["Live classes"],
    preferredOrder: ["Zoom", "Google Meet", "Microsoft Teams", "YouTube Live"],
    maxChips: 4,
  },
  {
    id: "messages",
    label: "WhatsApp, Email & Push",
    categories: ["WhatsApp and SMS", "Email", "Apps and notifications"],
    preferredOrder: ["WhatsApp Business", "SendGrid", "Push notifications", "Amazon SES", "Twilio SMS"],
    maxChips: 4,
  },
  {
    id: "payments",
    label: "Payments & checkout (0% cut)",
    categories: ["Payments"],
    preferredOrder: ["Razorpay", "Stripe", "Paytm", "DOKU", "Apple Pay and Google Pay"],
    maxChips: 5,
  },
  {
    id: "platform",
    label: "Video, SSO & automation",
    categories: ["Automation and developers", "Video", "Sign-in and SSO", "AI"],
    preferredOrder: ["Zapier", "Cloudflare Stream", "AWS video", "Google login", "OpenAI"],
    maxChips: 4,
  },
];

function pickLaneItems(items: DirectoryItem[], lane: LaneConfig): DirectoryItem[] {
  const inLane = items.filter(
    (x) => x.live && isBrand(x.logo) && lane.categories.includes(x.category)
  );

  const picked: DirectoryItem[] = [];
  const usedLogos = new Set<string>();

  for (const prefName of lane.preferredOrder) {
    const match = inLane.find((x) => x.name === prefName && !usedLogos.has(x.logo));
    if (match) {
      picked.push(match);
      usedLogos.add(match.logo);
    }
  }

  for (const item of inLane) {
    if (picked.length >= lane.maxChips) break;
    if (!usedLogos.has(item.logo)) {
      picked.push(item);
      usedLogos.add(item.logo);
    }
  }

  return picked.slice(0, lane.maxChips);
}

/* Homepage: Hub & Connected Flow diagram linking live academy tools around LMS Domain.
   Editable from Admin > Website > Integrations (stripEyebrow, stripTitle, stripLink, directory). */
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
  const grouped = useMemo(() => {
    return LANES.map((lane) => ({
      ...lane,
      items: pickLaneItems(items, lane),
    }));
  }, [items]);

  const totalLive = useMemo(() => items.filter((x) => x.live).length, [items]);

  const cycleCandidates = useMemo(() => {
    const firsts = grouped
      .map((g) => (g.items[0] ? { lane: g.id, item: g.items[0] } : null))
      .filter((x): x is { lane: LaneId; item: DirectoryItem } => Boolean(x));
    return firsts;
  }, [grouped]);

  const [selected, setSelected] = useState<{ lane: LaneId; item: DirectoryItem } | null>(() =>
    cycleCandidates[0] || null
  );
  const [userInteracted, setUserInteracted] = useState(false);

  // Sync default selection if items change
  useEffect(() => {
    if (!selected && cycleCandidates[0]) {
      setSelected(cycleCandidates[0]);
    }
  }, [selected, cycleCandidates]);

  // Calmly cycle active connection beam across the 4 lanes until visitor hovers/clicks
  useEffect(() => {
    if (userInteracted || cycleCandidates.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setSelected((prev) => {
        if (!prev) return cycleCandidates[0];
        const idx = cycleCandidates.findIndex((c) => c.lane === prev.lane);
        const next = cycleCandidates[(idx + 1) % cycleCandidates.length];
        return next || prev;
      });
    }, 3600);

    return () => clearInterval(timer);
  }, [userInteracted, cycleCandidates]);

  const liveLogoCount = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((x) => x.live && isBrand(x.logo) && !seen.has(x.logo) && !!seen.add(x.logo)).length;
  }, [items]);

  if (liveLogoCount < 4) return null;

  const activeLane = selected?.lane || "live";
  const activeItem = selected?.item || cycleCandidates[0]?.item;

  const handleSelect = (lane: LaneId, item: DirectoryItem, lock = true) => {
    if (lock) setUserInteracted(true);
    setSelected({ lane, item });
  };

  const renderLaneCard = (laneData: (typeof grouped)[number]) => {
    if (laneData.items.length === 0) return null;
    const isLaneActive = activeLane === laneData.id;

    return (
      <div
        key={laneData.id}
        className={cn(
          "rounded-[20px] border bg-white/95 p-4 transition-all duration-300 shadow-[0_8px_24px_-14px_rgba(16,16,24,0.12)]",
          isLaneActive
            ? "border-[#6C4BFF]/40 shadow-[0_14px_32px_-14px_rgba(108,75,255,0.22)]"
            : "border-[#EAEAF0]"
        )}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
            {laneData.label}
          </p>
          {isLaneActive && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#6C4BFF]" aria-hidden="true" />
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {laneData.items.map((item) => {
            const isActive = activeItem?.name === item.name && activeLane === laneData.id;
            return (
              <button
                key={item.name}
                type="button"
                onMouseEnter={() => handleSelect(laneData.id, item, true)}
                onFocus={() => handleSelect(laneData.id, item, true)}
                onClick={() => handleSelect(laneData.id, item, true)}
                aria-pressed={isActive}
                className={cn(
                  "group inline-flex items-center gap-2 rounded-[12px] border bg-white px-3 py-1.5 pl-1.5 text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                  isActive
                    ? "border-[#6C4BFF] text-[#0A0A0B] ring-3 ring-[#6C4BFF]/14 shadow-[0_4px_12px_-4px_rgba(108,75,255,0.28)]"
                    : "border-[#E8E8EE] text-[#27272A] hover:border-[#C7BFFF] hover:bg-[#FCFCFE]"
                )}
              >
                {isBrand(item.logo) && <BrandMark name={item.logo} size={28} />}
                <span className="whitespace-nowrap">{item.logo || item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const leftLanes = grouped.filter((l) => l.id === "live" || l.id === "messages");
  const rightLanes = grouped.filter((l) => l.id === "payments" || l.id === "platform");

  const renderReadout = (className?: string) => {
    if (!activeItem) return null;
    return (
      <div
        className={cn(
          "relative z-10 mx-auto w-full max-w-[680px] flex-col gap-3 rounded-[18px] border border-[#E5E3F2] bg-white/95 px-4 py-3.5 text-left shadow-[0_12px_30px_-14px_rgba(16,16,24,0.16)] sm:flex-row sm:items-center sm:justify-between sm:px-5",
          className
        )}
      >
        <div className="flex items-start gap-3 min-w-0 sm:items-center">
          {isBrand(activeItem.logo) && <BrandMark name={activeItem.logo} size={34} />}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-urbanist text-[15.5px] font-semibold text-[#0A0A0B]">
                {activeItem.name}
              </span>
              <span className="rounded-full bg-[#F4F4F7] px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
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
            className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-[#E4E4EC] bg-[#FAFAFC] px-3 py-1.5 text-[12.5px] font-semibold text-[#5B3FE6] transition-colors hover:border-[#6C4BFF] hover:bg-[#F1EDFF] sm:self-center"
          >
            Learn more <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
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
          <p className="mx-auto mt-3 max-w-[560px] text-[15.5px] leading-[1.6] text-[#52525B]">
            Connect your live classes, payments, reminders and video storage into one academy — click any tool below to preview how it connects.
          </p>
        </div>

        {/* Connected Hub Stage */}
        <div
          onMouseLeave={() => setUserInteracted(false)}
          className="relative mt-10 overflow-hidden rounded-[26px] border border-[#ECECF1] bg-[#FAFAFC] p-5 sm:p-8 lg:p-10"
          style={{
            backgroundImage: "radial-gradient(rgba(10,10,11,0.08) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        >
          {/* Ambient Soft Radial Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(108,75,255,0.14),transparent_70%)]"
          />

          {/* Desktop + Mobile Symmetric Hub Grid */}
          <div className="relative z-10">
            {/* Desktop SVG Connector Beams (lg+, aligned strictly to the 3-column lane grid) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1120 296"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 hidden h-[296px] w-full lg:block"
            >
              <defs>
                <linearGradient id="hub-beam-left" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6C4BFF" stopOpacity="0.16" />
                  <stop offset="55%" stopColor="#6C4BFF" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#8F75FF" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="hub-beam-right" x1="100%" y1="0%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#6C4BFF" stopOpacity="0.16" />
                  <stop offset="55%" stopColor="#6C4BFF" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#8F75FF" stopOpacity="0.4" />
                </linearGradient>
              </defs>

              {/* Top-Left (Live classrooms -> Hub center 560,148) */}
              <path
                d="M 410 70 C 475 70, 480 140, 512 140"
                fill="none"
                stroke={activeLane === "live" ? "url(#hub-beam-left)" : "#E2E2EC"}
                strokeWidth={activeLane === "live" ? 2.5 : 1.5}
                strokeDasharray={activeLane === "live" ? undefined : "4 5"}
              />
              {activeLane === "live" && (
                <path
                  d="M 410 70 C 475 70, 480 140, 512 140"
                  fill="none"
                  stroke="#6C4BFF"
                  strokeWidth="2.5"
                  className="integration-beam-pulse"
                />
              )}

              {/* Bottom-Left (Messages -> Hub center) */}
              <path
                d="M 410 226 C 475 226, 480 156, 512 156"
                fill="none"
                stroke={activeLane === "messages" ? "url(#hub-beam-left)" : "#E2E2EC"}
                strokeWidth={activeLane === "messages" ? 2.5 : 1.5}
                strokeDasharray={activeLane === "messages" ? undefined : "4 5"}
              />
              {activeLane === "messages" && (
                <path
                  d="M 410 226 C 475 226, 480 156, 512 156"
                  fill="none"
                  stroke="#6C4BFF"
                  strokeWidth="2.5"
                  className="integration-beam-pulse"
                />
              )}

              {/* Top-Right (Payments -> Hub center) */}
              <path
                d="M 710 70 C 645 70, 640 140, 608 140"
                fill="none"
                stroke={activeLane === "payments" ? "url(#hub-beam-right)" : "#E2E2EC"}
                strokeWidth={activeLane === "payments" ? 2.5 : 1.5}
                strokeDasharray={activeLane === "payments" ? undefined : "4 5"}
              />
              {activeLane === "payments" && (
                <path
                  d="M 710 70 C 645 70, 640 140, 608 140"
                  fill="none"
                  stroke="#6C4BFF"
                  strokeWidth="2.5"
                  className="integration-beam-pulse"
                />
              )}

              {/* Bottom-Right (Video/SSO/Automation -> Hub center) */}
              <path
                d="M 710 226 C 645 226, 640 156, 608 156"
                fill="none"
                stroke={activeLane === "platform" ? "url(#hub-beam-right)" : "#E2E2EC"}
                strokeWidth={activeLane === "platform" ? 2.5 : 1.5}
                strokeDasharray={activeLane === "platform" ? undefined : "4 5"}
              />
              {activeLane === "platform" && (
                <path
                  d="M 710 226 C 645 226, 640 156, 608 156"
                  fill="none"
                  stroke="#6C4BFF"
                  strokeWidth="2.5"
                  className="integration-beam-pulse"
                />
              )}
            </svg>

            <div className="relative z-10 grid items-center gap-5 lg:grid-cols-[1fr_190px_1fr] lg:gap-x-7 lg:gap-y-6">
              {/* Left Lanes */}
              <div className="order-3 flex flex-col gap-4 lg:order-1">
                {leftLanes.map(renderLaneCard)}
              </div>

              {/* Center LMS Domain Hub Tile */}
              <div className="order-1 flex flex-col items-center justify-center text-center lg:order-2 lg:min-h-[296px]">
                <div className="grid h-[108px] w-[108px] place-items-center rounded-[28px] border border-[#E6E3FF] bg-white shadow-[0_20px_50px_-14px_rgba(108,75,255,0.34),0_0_0_8px_rgba(108,75,255,0.06)]">
                  <div>
                    <LmsDomainMark size={40} className="mx-auto block" />
                    <p className="mt-1.5 text-[11px] font-semibold tracking-[-0.01em] text-[#18181B]">
                      LMS Domain
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Lanes */}
              <div className="order-4 flex flex-col gap-4 lg:order-3">
                {rightLanes.map(renderLaneCard)}
              </div>

              {/* Single Shared Live Tool Readout Bar (under Hub on mobile, row 2 centered on desktop) */}
              {renderReadout("order-2 flex lg:order-4 lg:col-span-3")}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-center">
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
