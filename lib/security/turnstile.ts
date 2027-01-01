const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const DEV_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";
const DEV_TURNSTILE_SECRET_KEY = "1x0000000000000000000000000000000AA";

export function getTurnstileSiteKey(): string | null {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (siteKey) {
    return siteKey;
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_TURNSTILE_SITE_KEY;
  }

  return null;
}

function getTurnstileSecretKey(): string | null {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (secretKey) {
    return secretKey;
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_TURNSTILE_SECRET_KEY;
  }

  return null;
}

export async function verifyTurnstileToken(
  token: string,
  ip?: string,
): Promise<boolean> {
  const secretKey = getTurnstileSecretKey();
  if (!secretKey || !token.trim()) {
    return false;
  }

  const body = new URLSearchParams();
  body.set("secret", secretKey);
  body.set("response", token.trim());
  if (ip && ip !== "unknown") {
    body.set("remoteip", ip);
  }

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body,
    });

    if (!response.ok) {
      return false;
    }

    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    console.error("[turnstile] verification failed:", error);
    return false;
  }
}
