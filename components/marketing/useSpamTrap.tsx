"use client";

import React, { useEffect, useRef } from "react";

/**
 * Bot filter for enquiry forms (checked by the backend, utils/enquirySpam.ts):
 * - a hidden field people never see; bots that fill every field fill it in
 * - when the form opened; a send within a few seconds is a bot
 * Spread `trapFields()` into the payload and render `trap` inside the <form>.
 */
const timeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
};

export function useSpamTrap() {
  const startedAt = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const trapFields = () => ({
    hp: input.current?.value || "",
    formStartedAt: startedAt.current || undefined,
    // The visitor's time zone (e.g. Asia/Kolkata): shown on the lead next to the IP location
    tz: timeZone(),
  });

  const trap = (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Leave this field empty
        <input ref={input} type="text" name="hp" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );

  return { trap, trapFields };
}
