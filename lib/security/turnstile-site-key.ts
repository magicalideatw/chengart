const DEV_TURNSTILE_SITE_KEY = "1x00000000000000000000AA";

export function getPublicTurnstileSiteKey(): string {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (siteKey) {
    return siteKey;
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_TURNSTILE_SITE_KEY;
  }

  return "";
}
