"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  SendHorizontal,
  RotateCcw,
  ArrowUpRight,
  Calendar,
  Sparkles,
} from "lucide-react";
import { DomieOrb } from "./DomieOrb";
import {
  answerDomieQuestion,
  DOMIE_STARTER_QUESTIONS,
  type DomieActionLink,
} from "@/lib/domie-qa";
import { isIndiaTimeZone, type PricingCurrency } from "@/lib/currency";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: DomieActionLink[];
  followUps?: string[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm Domie. Ask me anything about LMS Domain — pricing, 0% commission, custom domains, mobile apps, or live classes.",
  followUps: DOMIE_STARTER_QUESTIONS,
};

export function DomieLauncher() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [currency, setCurrency] = useState<PricingCurrency>("INR");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAuthRoute =
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/signup") ||
    pathname?.startsWith("/forgot-password");

  useEffect(() => {
    setMounted(true);

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setCurrency(isIndiaTimeZone(tz) ? "INR" : "USD");
    } catch {
      setCurrency("INR");
    }

    let showTimer: ReturnType<typeof setTimeout> | null = null;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;

    try {
      if (typeof window !== "undefined" && !sessionStorage.getItem("domie_seen")) {
        showTimer = setTimeout(() => {
          setShowBubble(true);
          sessionStorage.setItem("domie_seen", "1");

          hideTimer = setTimeout(() => {
            setShowBubble(false);
          }, 6000);
        }, 2500);
      }
    } catch {}

    return () => {
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    // Focus input on desktop without jumping mobile keyboards
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 640;
    if (isDesktop) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isTyping, isOpen]);

  const openAssistant = useCallback(() => {
    setIsOpen(true);
    setShowBubble(false);
    try {
      sessionStorage.setItem("domie_seen", "1");
    } catch {}
  }, []);

  const triggerDemoModal = useCallback(() => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      if (window.location.hash.toLowerCase() === "#demo") {
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      } else {
        window.location.hash = "#demo";
      }
    }
  }, []);

  const sendQuestion = useCallback(
    (questionText: string) => {
      const trimmed = questionText.trim();
      if (!trimmed || isTyping) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        text: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const pushReply = () => {
        const res = answerDomieQuestion(trimmed, { currency });
        const botMsg: ChatMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "assistant",
          text: res.answer,
          links: res.links,
          followUps: res.followUps,
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      };

      if (prefersReduced) {
        pushReply();
        return;
      }

      setIsTyping(true);
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      replyTimerRef.current = setTimeout(pushReply, 280);
    },
    [currency, isTyping]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleReset = () => {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setIsTyping(false);
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  };

  if (!mounted || isAuthRoute) return null;

  return (
    <>
      {/* Chat Drawer */}
      {isOpen && (
        <div
          id="domie-chat-panel"
          role="dialog"
          aria-label="Domie assistant chat"
          className="fixed right-[12px] bottom-[74px] sm:right-[20px] sm:bottom-[84px] z-50 w-[calc(100vw-24px)] sm:w-[400px] max-w-[400px] h-[min(560px,calc(100dvh-100px))] rounded-[22px] bg-white border border-[#E4E4EC] shadow-[0_24px_70px_-16px_rgba(10,10,18,0.34)] flex flex-col overflow-hidden font-sans"
        >
          {/* Dark Header matching v5 Domie aesthetic */}
          <div className="relative isolate overflow-hidden bg-[#0B0A12] px-4 py-3.5 text-white shrink-0 border-b border-white/10">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <div className="absolute -left-10 -top-12 h-36 w-36 rounded-full bg-[#6C4BFF] opacity-35 blur-2xl" />
              <div className="absolute -right-8 -bottom-10 h-28 w-28 rounded-full bg-[#3B5BFF] opacity-25 blur-2xl" />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#15151C] ring-1 ring-[#7B5CFF]/50 grid place-items-center overflow-hidden shrink-0">
                  <DomieOrb size={34} surface="dark" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-urbanist font-semibold text-[15px] tracking-[-0.01em] text-white truncate">
                      Domie
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2 py-0.5 text-[10.5px] font-medium text-[#D9D3FF]">
                      <Sparkles className="w-2.5 h-2.5" /> Q&amp;A Assistant
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11.5px] text-[#A1A1AA] mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="truncate">Instant answers · LMS Domain</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    title="New conversation"
                    className="w-8 h-8 rounded-full grid place-items-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Domie chat"
                  className="w-8 h-8 rounded-full grid place-items-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Messages Body (data-lenis-prevent stops page scroll hijacking) */}
          <div
            data-lenis-prevent="true"
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#FAFAFC]"
          >
            {messages.map((msg, idx) => {
              const isLatestAssistant =
                msg.role === "assistant" && idx === messages.length - 1 && !isTyping;

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-[16px] rounded-br-[4px] bg-[#0A0A0B] px-3.5 py-2.5 text-[13.5px] leading-[1.5] text-white break-words shadow-xs">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-[#0E0E11] grid place-items-center shrink-0 mt-0.5 overflow-hidden">
                      <DomieOrb size={24} surface="dark" still />
                    </div>
                    <div className="max-w-[86%] rounded-[16px] rounded-tl-[4px] bg-white border border-[#E6E6EE] px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-[#151517] shadow-[0_2px_10px_-4px_rgba(15,15,30,0.08)] break-words whitespace-pre-line">
                      {msg.text}

                      {msg.links && msg.links.length > 0 && (
                        <div className="mt-2.5 pt-2.5 border-t border-[#F0F0F5] flex flex-wrap gap-1.5">
                          {msg.links.map((link) =>
                            link.isDemoTrigger ? (
                              <button
                                key={link.label}
                                type="button"
                                onClick={triggerDemoModal}
                                className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0B] hover:bg-[#232329] text-white px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                              >
                                <Calendar className="w-3 h-3" />
                                {link.label}
                              </button>
                            ) : (
                              <Link
                                key={link.href + link.label}
                                href={link.href}
                                onClick={() => setIsOpen(false)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#F3F2FA] hover:bg-[#E7E4FA] text-[#4C35C4] px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                              >
                                {link.label}
                                <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick-ask / follow-up chips on latest assistant message */}
                  {isLatestAssistant && msg.followUps && msg.followUps.length > 0 && (
                    <div className="pl-8 flex flex-wrap gap-1.5">
                      {msg.followUps.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendQuestion(q)}
                          className="text-left rounded-full border border-[#DFDFE9] bg-white hover:border-[#6C4BFF]/50 hover:bg-[#F7F5FF] px-2.5 py-1 text-[12px] text-[#3F3F46] hover:text-[#3A23B8] transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-[#0E0E11] grid place-items-center shrink-0 mt-0.5 overflow-hidden">
                  <DomieOrb size={24} surface="dark" still />
                </div>
                <div className="rounded-[16px] rounded-tl-[4px] bg-white border border-[#E6E6EE] px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6C4BFF] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6C4BFF] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6C4BFF] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Demo Escalation Strip */}
          <div className="px-4 py-2 bg-[#F4F3FB] border-t border-[#E8E6F4] flex items-center justify-between gap-2 text-[11.5px] text-[#52525B] shrink-0">
            <span className="truncate">Want a walkthrough with your courses?</span>
            <button
              type="button"
              onClick={triggerDemoModal}
              className="shrink-0 font-semibold text-[#5B3DF5] hover:text-[#4426DA] hover:underline"
            >
              Book a demo →
            </button>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-[#E6E6EE] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pricing, apps, live classes..."
              aria-label="Ask Domie a question"
              className="flex-1 min-w-0 bg-[#F5F5F8] border border-transparent focus:border-[#6C4BFF]/50 focus:bg-white rounded-[12px] px-3 py-2 text-[13.5px] text-[#151517] placeholder:text-[#71717A] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send question"
              className="w-9 h-9 rounded-[11px] bg-[#0A0A0B] hover:bg-[#232329] disabled:bg-[#E4E4EA] disabled:text-[#A1A1AA] text-white grid place-items-center shrink-0 transition-colors"
            >
              <SendHorizontal className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill + Domie Circle */}
      <div className="fixed right-[max(16px,env(safe-area-inset-right,0px))] bottom-[calc(16px+env(safe-area-inset-bottom,0px))] sm:right-[max(20px,env(safe-area-inset-right,0px))] sm:bottom-[calc(20px+env(safe-area-inset-bottom,0px))] z-50 flex items-center gap-2.5 font-sans">
        {/* Speech Bubble (Desktop only when closed) */}
        {!isOpen && (
          <button
            type="button"
            onClick={openAssistant}
            className={`hidden min-[560px]:block bg-white border border-[#E8E8EC] rounded-[14px_14px_4px_14px] py-1.5 px-3 text-[12.5px] text-[#151517] font-medium shadow-[0_12px_28px_-10px_rgba(0,0,0,0.25)] transition-all duration-400 whitespace-nowrap hover:border-[#6C4BFF]/40 ${
              showBubble
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-1.5 pointer-events-none"
            }`}
          >
            Hi! Ask Domie about LMS Domain
          </button>
        )}

        {/* Domie Floating Circular Launcher Button */}
        <button
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : openAssistant())}
          aria-expanded={isOpen}
          aria-controls="domie-chat-panel"
          aria-label={isOpen ? "Close Domie chat assistant" : "Ask Domie about LMS Domain"}
          className="group relative w-[46px] h-[46px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#0E0E11] border-[1.5px] border-[rgba(123,92,255,0.55)] shadow-[0_6px_20px_-6px_rgba(123,92,255,0.55)] grid place-items-center overflow-hidden shrink-0 origin-center transition-transform duration-200 hover:scale-[1.06] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#6C4BFF] cursor-pointer"
        >
          {/* Soft scaling pulse ring when closed */}
          {!isOpen && (
            <span
              className="absolute inset-0 rounded-full border border-[rgba(123,92,255,0.5)] animate-ping pointer-events-none opacity-30 duration-1000"
              aria-hidden="true"
            />
          )}

          {isOpen ? (
            <X className="w-5 h-5 text-white relative z-10" />
          ) : (
            <DomieOrb
              size={44}
              surface="dark"
              className="w-[38px] h-[38px] sm:w-[44px] sm:h-[44px] relative z-10"
            />
          )}
        </button>
      </div>
    </>
  );
}

export default DomieLauncher;
