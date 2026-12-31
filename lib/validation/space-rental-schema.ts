import { z } from "zod";
import {
  quoteSpaceRental,
  spaceRentalPlanIds,
} from "@/lib/space-rental/quote";

export const spaceRentalInquirySchema = z
  .object({
    name: z.string().trim().min(1, "請填寫姓名"),
    email: z.string().trim().email("請填寫有效的 Email"),
    phone: z.string().trim().min(1, "請填寫電話"),
    planId: z.enum(spaceRentalPlanIds, {
      error: "請選擇租借類別",
    }),
    rentalDate: z.string().trim().min(1, "請填寫租借日期"),
    startTime: z.string().trim().min(1, "請填寫開始時間"),
    endTime: z.string().trim().min(1, "請填寫結束時間"),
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
