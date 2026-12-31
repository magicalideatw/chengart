"use client";

import { useEffect, useRef, useState } from "react";
import {
  fromSpaceRentalTime24,
  SPACE_RENTAL_HOURS_12,
  SPACE_RENTAL_MINUTES,
  toSpaceRentalTime24,
  type SpaceRentalHour12,
  type SpaceRentalMinute,
  type SpaceRentalPeriod,
} from "@/lib/space-rental/quote";

const selectClass =
  "w-full rounded-xl border border-border bg-surface px-2 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-1 focus:ring-gold sm:px-3";

type SpaceTimeSelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  minTime?: string;
  required?: boolean;
};

function isBeforeMinTime(time24: string, minTime?: string): boolean {
  return Boolean(minTime && time24 < minTime);
}

function isPeriodDisabled(
  period: SpaceRentalPeriod,
  minTime?: string,
): boolean {
  if (!minTime) {
    return false;
  }

  return SPACE_RENTAL_HOURS_12.every((hour12) =>
    SPACE_RENTAL_MINUTES.every((minute) =>
      isBeforeMinTime(toSpaceRentalTime24(period, hour12, minute), minTime),
    ),
  );
}

function isHourDisabled(
  period: SpaceRentalPeriod | "",
  hour12: SpaceRentalHour12,
  minTime?: string,
): boolean {
  if (!minTime || !period) {
    return false;
  }

  return SPACE_RENTAL_MINUTES.every((minute) =>
    isBeforeMinTime(toSpaceRentalTime24(period, hour12, minute), minTime),
  );
}

function isMinuteDisabled(
  period: SpaceRentalPeriod | "",
  hour12: SpaceRentalHour12 | "",
  minute: SpaceRentalMinute,
  minTime?: string,
): boolean {
  if (!minTime || !period || !hour12) {
    return false;
  }

  return isBeforeMinTime(toSpaceRentalTime24(period, hour12, minute), minTime);
}

export function SpaceTimeSelect({
  id,
  label,
  value,
  onChange,
  minTime,
  required = false,
}: SpaceTimeSelectProps) {
  const parsedValue = fromSpaceRentalTime24(value);
  const previousValueRef = useRef(value);
  const [period, setPeriod] = useState<SpaceRentalPeriod | "">(
    parsedValue?.period ?? "",
  );
  const [hour12, setHour12] = useState<SpaceRentalHour12 | "">(
    parsedValue?.hour12 ?? "",
  );
  const [minute, setMinute] = useState<SpaceRentalMinute | "">(
    parsedValue?.minute ?? "",
  );

  useEffect(() => {
    const previousValue = previousValueRef.current;
    previousValueRef.current = value;

    if (!value) {
      if (previousValue) {
        setPeriod("");
        setHour12("");
        setMinute("");
      }
      return;
    }

    const next = fromSpaceRentalTime24(value);
    if (!next) {
      return;
    }

    setPeriod(next.period);
    setHour12(next.hour12);
    setMinute(next.minute);
  }, [value]);

  function emitChange(
    nextPeriod: SpaceRentalPeriod | "",
    nextHour12: SpaceRentalHour12 | "",
    nextMinute: SpaceRentalMinute | "",
  ) {
    if (!nextPeriod || !nextHour12 || !nextMinute) {
      onChange("");
      return;
    }

    onChange(toSpaceRentalTime24(nextPeriod, nextHour12, nextMinute));
  }

  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      <label className="sr-only" htmlFor={`${id}-period`}>
        {label}上午或下午
      </label>
      <select
        id={`${id}-period`}
        value={period}
        required={required}
        aria-label={`${label}上午或下午`}
        onChange={(event) => {
          const nextPeriod = event.target.value as SpaceRentalPeriod | "";
          setPeriod(nextPeriod);
          emitChange(nextPeriod, hour12, minute);
        }}
        className={selectClass}
      >
        <option value="" disabled>
          上午／下午
        </option>
        <option value="pm" disabled={isPeriodDisabled("pm", minTime)}>
          下午
        </option>
        <option value="am" disabled={isPeriodDisabled("am", minTime)}>
          上午
        </option>
      </select>

      <label className="sr-only" htmlFor={`${id}-hour`}>
        {label}小時
      </label>
      <select
        id={`${id}-hour`}
        value={hour12}
        required={required}
        aria-label={`${label}小時`}
        onChange={(event) => {
          const nextHour12 = event.target.value as SpaceRentalHour12 | "";
          setHour12(nextHour12);
          emitChange(period, nextHour12, minute);
        }}
        className={selectClass}
      >
        <option value="" disabled>
          時
        </option>
        {SPACE_RENTAL_HOURS_12.map((hour) => (
          <option
            key={hour}
            value={hour}
            disabled={isHourDisabled(period, hour, minTime)}
          >
            {hour}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor={`${id}-minute`}>
        {label}分鐘
      </label>
      <select
        id={`${id}-minute`}
        value={minute}
        required={required}
        aria-label={`${label}分鐘`}
        onChange={(event) => {
          const nextMinute = event.target.value as SpaceRentalMinute | "";
          setMinute(nextMinute);
          emitChange(period, hour12, nextMinute);
        }}
        className={selectClass}
      >
        <option value="" disabled>
          分
        </option>
        {SPACE_RENTAL_MINUTES.map((item) => (
          <option
            key={item}
            value={item}
            disabled={isMinuteDisabled(period, hour12, item, minTime)}
          >
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}
