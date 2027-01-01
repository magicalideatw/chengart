"use server";

import { sendNewSpaceRentalInquiryEmail } from "@/lib/email";
import {
  guardPublicFormSubmission,
  type PublicFormProtectionInput,
} from "@/lib/security/public-form-guard";
import { quoteSpaceRental } from "@/lib/space-rental/quote";
import {
  spaceRentalInquirySchema,
  type SpaceRentalInquiryInput,
} from "@/lib/validation/space-rental-schema";

export type SubmitSpaceRentalInquiryResult =
  | { success: true }
  | { success: false; error: string };

export async function submitSpaceRentalInquiry(
  input: SpaceRentalInquiryInput & PublicFormProtectionInput,
): Promise<SubmitSpaceRentalInquiryResult> {
  const guard = await guardPublicFormSubmission({
    honeypot: input.honeypot,
    turnstileToken: input.turnstileToken,
    email: input.email,
    phone: input.phone,
  });

  if (!guard.ok) {
    return { success: false, error: guard.error };
  }

  const parsed = spaceRentalInquirySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "表單資料有誤",
    };
  }

  const quoted = quoteSpaceRental({
    planId: parsed.data.planId,
    rentalDate: parsed.data.rentalDate,
    startTime: parsed.data.startTime,
    endTime: parsed.data.endTime,
  });

  if (!quoted.ok) {
    return {
      success: false,
      error: quoted.error,
    };
  }

  const sent = await sendNewSpaceRentalInquiryEmail({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    rentalDate: parsed.data.rentalDate,
    dayTypeLabel: quoted.quote.dayTypeLabel,
    planTitle: quoted.quote.planTitle,
    startTime: quoted.quote.startTime,
    endTime: quoted.quote.endTime,
    durationHours: quoted.quote.durationHours,
    billedHours: quoted.quote.billedHours,
    hourlyRate: quoted.quote.hourlyRate,
    priceTypeLabel: quoted.quote.priceTypeLabel,
    estimatedTotal: quoted.quote.estimatedTotal,
    purpose: parsed.data.purpose,
    note: parsed.data.note,
  });

  if (!sent) {
    return {
      success: false,
      error: "寄送失敗，請稍後再試或直接 Email 聯絡我們",
    };
  }

  return { success: true };
}
