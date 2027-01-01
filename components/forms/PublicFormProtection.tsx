"use client";

import { useId, useState } from "react";
import { TurnstileField } from "@/components/forms/TurnstileField";
import { getPublicTurnstileSiteKey } from "@/lib/security/turnstile-site-key";

type PublicFormProtectionProps = {
  honeypot: string;
  onHoneypotChange: (value: string) => void;
  onTokenChange: (token: string) => void;
  resetKey?: number;
};

export function usePublicFormProtection() {
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetKey, setResetKey] = useState(0);

  function resetTurnstile() {
    setTurnstileToken("");
    setResetKey((current) => current + 1);
  }

  return {
    honeypot,
    setHoneypot,
    turnstileToken,
    setTurnstileToken,
    resetKey,
    resetTurnstile,
  };
}

export function PublicFormProtection({
  honeypot,
  onHoneypotChange,
  onTokenChange,
  resetKey = 0,
}: PublicFormProtectionProps) {
  const honeypotId = useId();
  const siteKey = getPublicTurnstileSiteKey();

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor={honeypotId}>公司網站</label>
        <input
          id={honeypotId}
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => onHoneypotChange(event.target.value)}
        />
      </div>
      <TurnstileField
        siteKey={siteKey}
        onTokenChange={onTokenChange}
        resetKey={resetKey}
      />
    </>
  );
}
