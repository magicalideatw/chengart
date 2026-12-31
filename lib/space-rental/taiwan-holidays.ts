/**
 * Taiwan national holidays and official makeup holidays.
 * 2027 dates follow the DGPA 116年 government office calendar.
 * 2028 dates use published national holiday rules; the official 2028
 * office calendar had not been released as of 2027-01-01.
 */
export const taiwanNationalHolidays = new Set<string>([
  // 2027 / 民國116年
  "2027-01-01",
  "2027-02-04",
  "2027-02-05",
  "2027-02-06",
  "2027-02-07",
  "2027-02-08",
  "2027-02-09",
  "2027-02-10",
  "2027-02-28",
  "2027-03-01",
  "2027-04-04",
  "2027-04-05",
  "2027-04-06",
  "2027-04-30",
  "2027-05-01",
  "2027-06-09",
  "2027-09-15",
  "2027-09-28",
  "2027-10-10",
  "2027-10-11",
  "2027-10-25",
  "2027-12-24",
  "2027-12-25",
  "2027-12-31",
  // 2028 / 民國117年 — national holidays and rule-based makeup days
  "2028-01-01",
  "2028-01-24",
  "2028-01-25",
  "2028-01-26",
  "2028-01-27",
  "2028-01-28",
  "2028-02-28",
  "2028-04-03",
  "2028-04-04",
  "2028-05-01",
  "2028-05-28",
  "2028-05-29",
  "2028-09-28",
  "2028-10-03",
  "2028-10-10",
  "2028-10-25",
  "2028-12-25",
]);

export function isTaiwanNationalHoliday(isoDate: string): boolean {
  return taiwanNationalHolidays.has(isoDate);
}
