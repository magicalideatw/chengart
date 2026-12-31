"use client";

import { useEffect, useRef, useState } from "react";
import {
  fromSpaceRentalTime24,
  SPACE_RENTAL_HOURS_24,
  SPACE_RENTAL_MINUTES,
  toSpaceRentalTime24,
  type SpaceRentalHour24,
  type SpaceRentalMinute,
} from "@/lib/space-rental/quote";

const selectClass =
  "w-full rounded-xl border border-border bg-surface px-3 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-1 focus:ring-gold";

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

function isHourDisabled(hour24: SpaceRentalHour24, minTime?: string): boolean {
  if (!minTime) {
    return false;
  }

  return SPACE_RENTAL_MINUTES.every((minute) =>
    isBeforeMinTime(toSpaceRentalTime24(hour24, minute), minTime),
  );
}

function isMinuteDisabled(
  hour24: SpaceRentalHour24 | "",
  minute: SpaceRentalMinute,
  minTime?: string,
): boolean {
  if (!minTime || !hour24) {
    return false;
  }

  return isBeforeMinTime(toSpaceRentalTime24(hour24, minute), minTime);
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
  const [hour24, setHour24] = useState<SpaceRentalHour24 | "">(
    parsedValue?.hour24 ?? "",
  );
  const [minute, setMinute] = useState<SpaceRentalMinute | "">(
    parsedValue?.minute ?? "",
  );

  useEffect(() => {
    const previousValue = previousValueRef.current;
    previousValueRef.current = value;

    if (!value) {
      if (previousValue) {
        setHour24("");
        setMinute("");
      }
      return;
    }

    const next = fromSpaceRentalTime24(value);
    if (!next) {
      return;
    }

    setHour24(next.hour24);
    setMinute(next.minute);
  }, [value]);

  function emitChange(
    nextHour24: SpaceRentalHour24 | "",
    nextMinute: SpaceRentalMinute | "",
  ) {
    if (!nextHour24 || !nextMinute) {
      onChange("");
      return;
    }

    onChange(toSpaceRentalTime24(nextHour24, nextMinute));
  }

  return (
    <div className="mt-2 flex items-center gap-2">
      <label className="sr-only" htmlFor={`${id}-hour`}>
        {label}小時
      </label>
      <select
        id={`${id}-hour`}
        value={hour24}
        required={required}
        aria-label={`${label}小時`}
        onChange={(event) => {
          const nextHour24 = event.target.value as SpaceRentalHour24 | "";
          setHour24(nextHour24);
          emitChange(nextHour24, minute);
        }}
        className={selectClass}
      >
        <option value="" disabled>
          時
        </option>
        {SPACE_RENTAL_HOURS_24.map((hour) => (
          <option
            key={hour}
            value={hour}
            disabled={isHourDisabled(hour, minTime)}
          >
            {hour}
          </option>
        ))}
      </select>

      <span className="shrink-0 text-base font-medium text-foreground" aria-hidden>
        :
      </span>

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
          emitChange(hour24, nextMinute);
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
            disabled={isMinuteDisabled(hour24, item, minTime)}
          >
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}
