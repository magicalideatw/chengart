import { headers } from "next/headers";
import { isBlockedEmailDomain } from "@/lib/security/email-blacklist";
import { isValidPublicPhone, PUBLIC_PHONE_ERROR } from "@/lib/security/phone";
import { consumePublicFormRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";

export type PublicFormProtectionInput = {
  honeypot?: string;
  turnstileToken?: string;
  email?: string;
  phone?: string;
};

export type PublicFormGuardResult =
  | { ok: true }
  | { ok: false; error: string };

async function getRequestIp(): Promise<string> {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  return headerStore.get("x-real-ip")?.trim() || "unknown";
}

export async function guardPublicFormSubmission(
  input: PublicFormProtectionInput,
): Promise<PublicFormGuardResult> {
  if (input.honeypot?.trim()) {
    return { ok: false, error: "送出失敗，請稍後再試" };
  }

  const ip = await getRequestIp();
  if (!consumePublicFormRateLimit(ip)) {
    return { ok: false, error: "提交次數過多，請稍後再試" };
  }

  const turnstileOk = await verifyTurnstileToken(
    input.turnstileToken ?? "",
    ip,
  );
  if (!turnstileOk) {
    return { ok: false, error: "請完成人機驗證" };
  }

  if (input.email && isBlockedEmailDomain(input.email)) {
    return { ok: false, error: "此 Email 無法使用，請改用其他信箱" };
  }

  if (input.phone && !isValidPublicPhone(input.phone)) {
    return { ok: false, error: PUBLIC_PHONE_ERROR };
  }

  return { ok: true };
}
