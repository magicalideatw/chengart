import { spaceRentalContent } from "@/lib/data/space-rental";
import {
  getTaiwanNationalHolidayName,
  isTaiwanNationalHoliday,
} from "@/lib/space-rental/taiwan-holidays";

export const SPACE_RENTAL_TIME_ZONE = "Asia/Taipei";
export const SPACE_MIN_BILLED_HOURS = 2;
export const SPACE_ADVANCE_HOURS = 48;

export const spaceRentalPlanIds = [
  "cultural-non-fee",
  "cultural-fee",
  "corporate",
] as const;

export type SpaceRentalPlanId = (typeof spaceRentalPlanIds)[number];

export type SpaceRentalQuoteInput = {
  planId: string;
  rentalDate: string;
  startTime: string;
  endTime: string;
  now?: Date;
};

export type SpaceRentalQuote = {
  planId: SpaceRentalPlanId;
  planTitle: string;
  rentalDate: string;
  startTime: string;
  endTime: string;
  billedHours: number;
  durationHours: number;
  isHolidayRate: boolean;
  isAdvanceRate: boolean;
  hourlyRate: number;
  regularHourlyRate: number;
  discountAmount: number;
  estimatedTotal: number;
  priceTypeLabel: string;
  dayTypeLabel: string;
};

export type SpaceRentalQuoteResult =
  | { ok: true; quote: SpaceRentalQuote }
  | { ok: false; error: string };

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):(00|30)$/;
const ANY_MINUTE_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const SPACE_RENTAL_HOURS_24 = [
  "00",
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
] as const;
export const SPACE_RENTAL_MINUTES = ["00", "30"] as const;

export type SpaceRentalHour24 = (typeof SPACE_RENTAL_HOURS_24)[number];
export type SpaceRentalMinute = (typeof SPACE_RENTAL_MINUTES)[number];

export type SpaceRentalClockParts = {
  hour24: SpaceRentalHour24;
  minute: SpaceRentalMinute;
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function getTaipeiNowParts(now = new Date()): {
  date: string;
  time: string;
  dateTimeMs: number;
} {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SPACE_RENTAL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const lookup = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    time: `${lookup.hour}:${lookup.minute}`,
    dateTimeMs: now.getTime(),
  };
}

export function getTaipeiDateTimeMs(isoDate: string, time: string): number {
  return new Date(`${isoDate}T${time}:00+08:00`).getTime();
}

export function getTaipeiWeekday(isoDate: string): number {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: SPACE_RENTAL_TIME_ZONE,
    weekday: "short",
  }).format(new Date(`${isoDate}T12:00:00+08:00`));

  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
}

export function isSpaceRentalHolidayRate(isoDate: string): boolean {
  const weekday = getTaipeiWeekday(isoDate);
  return weekday === 0 || weekday === 5 || weekday === 6 || isTaiwanNationalHoliday(isoDate);
}

export function getSpaceRentalDayTypeLabel(isoDate: string): string | null {
  if (!DATE_PATTERN.test(isoDate)) {
    return null;
  }

  if (!isSpaceRentalHolidayRate(isoDate)) {
    return "平日（週一至四）";
  }

  const holidayName = getTaiwanNationalHolidayName(isoDate);
  return holidayName
    ? `假日（週五至日及國定假日）・${holidayName}`
    : "假日（週五至日及國定假日）";
}

export function getSpaceRentalPlan(planId: string) {
  return spaceRentalContent.pricing.plans.find((plan) => plan.id === planId);
}

export function toSpaceRentalTime24(
  hour24: SpaceRentalHour24,
  minute: SpaceRentalMinute,
): string {
  return `${hour24}:${minute}`;
}

export function fromSpaceRentalTime24(
  time: string,
): SpaceRentalClockParts | null {
  if (!TIME_PATTERN.test(time)) {
    return null;
  }

  const [hourText, minuteText] = time.split(":");

  return {
    hour24: hourText as SpaceRentalHour24,
    minute: minuteText as SpaceRentalMinute,
  };
}

export function isSpaceRentalHalfHourTime(time: string): boolean {
  return TIME_PATTERN.test(time);
}

function parseTimeToMinutes(time: string): number | null {
  if (!TIME_PATTERN.test(time)) {
    return null;
  }

  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getInvalidTimeError(startTime: string, endTime: string): string {
  const startHasValidClock = ANY_MINUTE_TIME_PATTERN.test(startTime);
  const endHasValidClock = ANY_MINUTE_TIME_PATTERN.test(endTime);

  if (
    (startHasValidClock && !isSpaceRentalHalfHourTime(startTime)) ||
    (endHasValidClock && !isSpaceRentalHalfHourTime(endTime))
  ) {
    return "開始與結束時間的分鐘僅可選擇 00 或 30";
  }

  return "請填寫有效的開始與結束時間";
}

export function formatNtDollar(amount: number): string {
  return `NT$${amount.toLocaleString("zh-TW")}`;
}

export function formatSpaceRentalHours(hours: number): string {
  return `${hours} 小時`;
}

export function quoteSpaceRental(
  input: SpaceRentalQuoteInput,
): SpaceRentalQuoteResult {
  const plan = getSpaceRentalPlan(input.planId);
  if (!plan) {
    return { ok: false, error: "請選擇租借類別" };
  }

  if (!DATE_PATTERN.test(input.rentalDate)) {
    return { ok: false, error: "請填寫有效的租借日期" };
  }

  const startMinutes = parseTimeToMinutes(input.startTime);
  const endMinutes = parseTimeToMinutes(input.endTime);
  if (startMinutes === null || endMinutes === null) {
    return {
      ok: false,
      error: getInvalidTimeError(input.startTime, input.endTime),
    };
  }

  if (endMinutes <= startMinutes) {
    return { ok: false, error: "結束時間須晚於開始時間" };
  }

  const durationMinutes = endMinutes - startMinutes;
  const durationHours = durationMinutes / 60;

  const now = input.now ?? new Date();
  const taipeiNow = getTaipeiNowParts(now);
  if (input.rentalDate < taipeiNow.date) {
    return { ok: false, error: "不可選擇已過去的日期" };
  }

  const startMs = getTaipeiDateTimeMs(input.rentalDate, input.startTime);
  if (startMs < now.getTime()) {
    return { ok: false, error: "不可選擇已過去的時間" };
  }

  const billedHours = Math.max(
    SPACE_MIN_BILLED_HOURS,
    Math.ceil(durationHours),
  );
  const isHolidayRate = isSpaceRentalHolidayRate(input.rentalDate);
  const hoursUntilStart = (startMs - now.getTime()) / 3_600_000;
  const isAdvanceRate = hoursUntilStart >= SPACE_ADVANCE_HOURS;
  const regularHourlyRate = isHolidayRate
    ? plan.holidayHourly
    : plan.weekdayHourly;
  const advanceHourlyRate = isHolidayRate
    ? plan.holidayAdvanceHourly
    : plan.weekdayAdvanceHourly;
  const hourlyRate = isAdvanceRate ? advanceHourlyRate : regularHourlyRate;
  const estimatedTotal = hourlyRate * billedHours;
  const discountAmount = isAdvanceRate
    ? (regularHourlyRate - advanceHourlyRate) * billedHours
    : 0;

  return {
    ok: true,
    quote: {
      planId: plan.id as SpaceRentalPlanId,
      planTitle: plan.title,
      rentalDate: input.rentalDate,
      startTime: input.startTime,
      endTime: input.endTime,
      billedHours,
      durationHours,
      isHolidayRate,
      isAdvanceRate,
      hourlyRate,
      regularHourlyRate,
      discountAmount,
      estimatedTotal,
      priceTypeLabel: isAdvanceRate
        ? "適用提前48小時預約優惠"
        : "適用一般租借價格",
      dayTypeLabel:
        getSpaceRentalDayTypeLabel(input.rentalDate) ??
        (isHolidayRate
          ? "假日（週五至日及國定假日）"
          : "平日（週一至四）"),
    },
  };
}

export function getTaipeiTodayIso(now = new Date()): string {
  return getTaipeiNowParts(now).date;
}

export function getTaipeiCurrentTime(now = new Date()): string {
  const { time } = getTaipeiNowParts(now);
  const [hours, minutes] = time.split(":");
  return `${pad(Number(hours))}:${pad(Number(minutes))}`;
}
