const PHONE_ALLOWED_PATTERN = /^\+?[\d\s\-()]+$/;

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function isValidPublicPhone(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed || !PHONE_ALLOWED_PATTERN.test(trimmed)) {
    return false;
  }

  const digits = normalizePhoneDigits(trimmed);
  if (digits.length < 8 || digits.length > 15) {
    return false;
  }

  if (/^(\d)\1+$/.test(digits)) {
    return false;
  }

  if (/(\d)\1{5,}/.test(digits)) {
    return false;
  }

  if (/^1?0{7,}$/.test(digits)) {
    return false;
  }

  return true;
}

export const PUBLIC_PHONE_ERROR = "請輸入有效的電話號碼";
