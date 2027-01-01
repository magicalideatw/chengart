import { z } from "zod";
import { isBlockedEmailDomain } from "@/lib/security/email-blacklist";
import { isValidPublicPhone, PUBLIC_PHONE_ERROR } from "@/lib/security/phone";

export const publicPhoneSchema = z
  .string()
  .trim()
  .min(1, "請填寫電話")
  .refine(isValidPublicPhone, PUBLIC_PHONE_ERROR);

export const publicEmailSchema = z
  .string()
  .trim()
  .min(1, "請填寫 Email")
  .email("請輸入有效的 Email")
  .refine(
    (email) => !isBlockedEmailDomain(email),
    "此 Email 無法使用，請改用其他信箱",
  );
