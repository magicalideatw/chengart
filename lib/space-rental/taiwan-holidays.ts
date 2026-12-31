/**
 * Taiwan national holidays and official makeup holidays.
 * 2027 dates follow the DGPA 116年 government office calendar.
 * 2028 dates use published national holiday rules; the official 2028
 * office calendar had not been released as of 2027-01-01.
 */
export const taiwanNationalHolidayNames: Record<string, string> = {
  // 2027 / 民國116年
  "2027-01-01": "中華民國開國紀念日",
  "2027-02-04": "春節假期",
  "2027-02-05": "除夕",
  "2027-02-06": "春節",
  "2027-02-07": "春節",
  "2027-02-08": "春節",
  "2027-02-09": "春節補假",
  "2027-02-10": "春節補假",
  "2027-02-28": "和平紀念日",
  "2027-03-01": "和平紀念日補假",
  "2027-04-04": "兒童節",
  "2027-04-05": "清明節",
  "2027-04-06": "兒童節補假",
  "2027-04-30": "勞動節補假",
  "2027-05-01": "勞動節",
  "2027-06-09": "端午節",
  "2027-09-15": "中秋節",
  "2027-09-28": "孔子誕辰紀念日／教師節",
  "2027-10-10": "國慶日",
  "2027-10-11": "國慶日補假",
  "2027-10-25": "臺灣光復暨金門古寧頭大捷紀念日",
  "2027-12-24": "行憲紀念日補假",
  "2027-12-25": "行憲紀念日",
  "2027-12-31": "開國紀念日補假",
  // 2028 / 民國117年 — national holidays and rule-based makeup days
  "2028-01-01": "中華民國開國紀念日",
  "2028-01-24": "春節假期",
  "2028-01-25": "除夕",
  "2028-01-26": "春節",
  "2028-01-27": "春節",
  "2028-01-28": "春節",
  "2028-02-28": "和平紀念日",
  "2028-04-03": "兒童節及清明節補假",
  "2028-04-04": "兒童節／清明節",
  "2028-05-01": "勞動節",
  "2028-05-28": "端午節",
  "2028-05-29": "端午節補假",
  "2028-09-28": "孔子誕辰紀念日／教師節",
  "2028-10-03": "中秋節",
  "2028-10-10": "國慶日",
  "2028-10-25": "臺灣光復暨金門古寧頭大捷紀念日",
  "2028-12-25": "行憲紀念日",
};

export const taiwanNationalHolidays = new Set<string>(
  Object.keys(taiwanNationalHolidayNames),
);

export function isTaiwanNationalHoliday(isoDate: string): boolean {
  return taiwanNationalHolidays.has(isoDate);
}

export function getTaiwanNationalHolidayName(isoDate: string): string | null {
  return taiwanNationalHolidayNames[isoDate] ?? null;
}
