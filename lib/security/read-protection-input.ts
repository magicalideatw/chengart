import type { PublicFormProtectionInput } from "@/lib/security/public-form-guard";

export function readPublicFormProtectionInput(
  input: unknown,
): PublicFormProtectionInput {
  if (!input || typeof input !== "object") {
    return {};
  }

  const value = input as Record<string, unknown>;

  return {
    honeypot: typeof value.honeypot === "string" ? value.honeypot : undefined,
    turnstileToken:
      typeof value.turnstileToken === "string"
        ? value.turnstileToken
        : undefined,
    email: typeof value.email === "string" ? value.email : undefined,
    phone: typeof value.phone === "string" ? value.phone : undefined,
  };
}
