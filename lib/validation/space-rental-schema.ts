import { z } from "zod";
import {
  quoteSpaceRental,
  spaceRentalPlanIds,
} from "@/lib/space-rental/quote";
import {
  publicEmailSchema,
  publicPhoneSchema,
} from "@/lib/validation/public-contact-schema";

export const spaceRentalInquirySchema = z
  .object({
    name: z.string().trim().min(1, "請填寫姓名"),
    email: publicEmailSchema,
    phone: publicPhoneSchema,
    planId: z.enum(spaceRentalPlanIds, {
      error: "請選擇租借類別",
    }),
    rentalDate: z.string().trim().min(1, "請填寫租借日期"),
    startTime: z
      .string()
      .trim()
      .min(1, "請填寫開始時間")
      .regex(/^([01]\d|2[0-3]):(00|30)$/, "開始與結束時間的分鐘僅可選擇 00 或 30"),
    endTime: z
      .string()
      .trim()
      .min(1, "請填寫結束時間")
      .regex(/^([01]\d|2[0-3]):(00|30)$/, "開始與結束時間的分鐘僅可選擇 00 或 30"),
    purpose: z.string().trim().min(1, "請填寫使用用途"),
    note: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    const quoted = quoteSpaceRental({
      planId: data.planId,
      rentalDate: data.rentalDate,
      startTime: data.startTime,
      endTime: data.endTime,
    });

    if (!quoted.ok) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: quoted.error,
      });
    }
  });

export type SpaceRentalInquiryInput = z.infer<typeof spaceRentalInquirySchema>;
