"use server";

import { z } from "zod";
import {
  guardPublicFormSubmission,
  type PublicFormProtectionInput,
} from "@/lib/security/public-form-guard";
import {
  publicEmailSchema,
  publicPhoneSchema,
} from "@/lib/validation/public-contact-schema";

const eventRegistrationSchema = z.object({
  name: z.string().trim().min(1, "請填寫姓名"),
  phone: publicPhoneSchema,
  email: publicEmailSchema,
  childName: z.string().trim().optional(),
  childAge: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

export type SubmitEventRegistrationInput = z.infer<
  typeof eventRegistrationSchema
> &
  PublicFormProtectionInput;

export type SubmitEventRegistrationResult =
  | { success: true }
  | { success: false; error: string };

export async function submitEventRegistration(
  input: SubmitEventRegistrationInput,
): Promise<SubmitEventRegistrationResult> {
  const guard = await guardPublicFormSubmission({
    honeypot: input.honeypot,
    turnstileToken: input.turnstileToken,
    email: input.email,
    phone: input.phone,
  });

  if (!guard.ok) {
    return { success: false, error: guard.error };
  }

  const parsed = eventRegistrationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "表單資料有誤",
    };
  }

  return { success: true };
}
