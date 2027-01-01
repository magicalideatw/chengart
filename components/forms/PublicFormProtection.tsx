"use client";

import { useId, useState } from "react";

type PublicFormProtectionProps = {
  honeypot: string;
  onHoneypotChange: (value: string) => void;
};

export function usePublicFormProtection() {
  const [honeypot, setHoneypot] = useState("");

  return {
    honeypot,
    setHoneypot,
  };
}

export function PublicFormProtection({
  honeypot,
  onHoneypotChange,
}: PublicFormProtectionProps) {
  const honeypotId = useId();

  return (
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
  );
}
