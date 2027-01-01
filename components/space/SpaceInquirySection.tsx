"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { submitSpaceRentalInquiry } from "@/lib/actions/space-rental";
import { spaceRentalContent } from "@/lib/data/space-rental";
import {
  formatNtDollar,
  formatSpaceRentalHours,
  getSpaceRentalDayTypeLabel,
  getTaipeiCurrentTime,
  getTaipeiTodayIso,
  quoteSpaceRental,
  SPACE_MIN_BILLED_HOURS,
  type SpaceRentalPlanId,
} from "@/lib/space-rental/quote";
import { SpaceTimeSelect } from "@/components/space/SpaceTimeSelect";
import {
  PublicFormProtection,
  usePublicFormProtection,
} from "@/components/forms/PublicFormProtection";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-gold focus:ring-1 focus:ring-gold";

const sectionClass =
  "rounded-3xl border border-border bg-white p-6 shadow-[0_8px_40px_rgba(0,0,0,0.04)] sm:p-8";

export function SpaceInquirySection() {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [planId, setPlanId] = useState<SpaceRentalPlanId | "">("");
  const [rentalDate, setRentalDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const {
    honeypot,
    setHoneypot,
    turnstileToken,
    setTurnstileToken,
    resetKey,
    resetTurnstile,
  } = usePublicFormProtection();

  const { inquiry, footerCta, pricing } = spaceRentalContent;
  const selectedPlan = pricing.plans.find((plan) => plan.id === planId);
  const todayIso = getTaipeiTodayIso(now);
  const currentTime = getTaipeiCurrentTime(now);
  const startTimeMin = rentalDate === todayIso ? currentTime : undefined;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);

    return () => window.clearInterval(timer);
  }, []);

  const quoteResult = useMemo(() => {
    if (!planId || !rentalDate || !startTime || !endTime) {
      return null;
    }

    return quoteSpaceRental({
      planId,
      rentalDate,
      startTime,
      endTime,
      now,
    });
  }, [planId, rentalDate, startTime, endTime, now]);

  const dayTypeLabel = rentalDate
    ? getSpaceRentalDayTypeLabel(rentalDate)
    : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (!planId) {
      setError("請選擇租借類別");
      return;
    }

    startTransition(async () => {
      const result = await submitSpaceRentalInquiry({
        name,
        email,
        phone,
        planId,
        rentalDate,
        startTime,
        endTime,
        purpose,
        note,
        honeypot,
        turnstileToken,
      });

      if (!result.success) {
        setError(result.error);
        resetTurnstile();
        return;
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setPlanId("");
      setRentalDate("");
      setStartTime("");
      setEndTime("");
      setPurpose("");
      setNote("");
    });
  }

  return (
    <>
      <section id="inquiry" className="bg-white py-16 sm:py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <FadeIn>
            <SectionHeader
              label={inquiry.label}
              title={inquiry.title}
              description={inquiry.description}
              align="center"
            />
          </FadeIn>

          <FadeIn className="mx-auto mt-10 max-w-2xl sm:mt-14" delay={0.08}>
            <div className="mb-5 rounded-2xl border border-border bg-surface px-5 py-4 text-sm leading-relaxed text-muted sm:px-6 sm:py-5">
              {inquiry.calendarHint}
            </div>

            <form onSubmit={handleSubmit} className={`relative ${sectionClass}`}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    姓名 <span className="text-gold">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    Email <span className="text-gold">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    電話 <span className="text-gold">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground">
                    租借日期 <span className="text-gold">*</span>
                  </label>
                  <input
                    type="date"
                    value={rentalDate}
                    min={todayIso}
                    onChange={(event) => setRentalDate(event.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">
                    {inquiry.planLabel} <span className="text-gold">*</span>
                  </label>
                  <select
                    value={planId}
                    onChange={(event) =>
                      setPlanId(event.target.value as SpaceRentalPlanId | "")
                    }
                    className={inputClass}
                    required
                  >
                    <option value="" disabled>
                      {inquiry.planPlaceholder}
                    </option>
                    {pricing.plans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.title}
                      </option>
                    ))}
                  </select>
                  {selectedPlan &&
                  "qualificationNote" in selectedPlan &&
                  selectedPlan.qualificationNote ? (
                    <div className="mt-3 space-y-2 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-muted">
                      {selectedPlan.qualificationNote.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground">
                    {inquiry.startTimeLabel} <span className="text-gold">*</span>
                  </p>
                  <SpaceTimeSelect
                    id="space-start-time"
                    label={inquiry.startTimeLabel}
                    value={startTime}
                    minTime={startTimeMin}
                    onChange={setStartTime}
                    required
                  />
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground">
                    {inquiry.endTimeLabel} <span className="text-gold">*</span>
                  </p>
                  <SpaceTimeSelect
                    id="space-end-time"
                    label={inquiry.endTimeLabel}
                    value={endTime}
                    onChange={setEndTime}
                    required
                  />
                </div>

                <p className="sm:col-span-2 text-xs leading-relaxed text-muted">
                  {inquiry.openingHoursHint}
                </p>

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">
                    使用用途 <span className="text-gold">*</span>
                  </label>
                  <input
                    type="text"
                    value={purpose}
                    onChange={(event) => setPurpose(event.target.value)}
                    placeholder="例如：戲劇排練、工作坊"
                    className={inputClass}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">
                    備註
                  </label>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={4}
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-gold/30 bg-gold-soft px-5 py-4 sm:px-6 sm:py-5">
                <p className="text-sm font-semibold text-foreground">
                  {inquiry.estimateTitle}
                </p>
                {dayTypeLabel || quoteResult?.ok ? (
                  <dl className="mt-4 space-y-2 text-sm text-muted">
                    {dayTypeLabel ? (
                      <div className="flex items-start justify-between gap-4">
                        <dt>租借日期類型</dt>
                        <dd className="text-right font-medium text-foreground">
                          {dayTypeLabel}
                        </dd>
                      </div>
                    ) : null}
                    {quoteResult?.ok ? (
                      <>
                        <div className="flex items-start justify-between gap-4">
                          <dt>實際租借時數</dt>
                          <dd className="text-right font-medium text-foreground">
                            {formatSpaceRentalHours(
                              quoteResult.quote.durationHours,
                            )}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <dt>計費時數</dt>
                          <dd className="text-right font-medium text-foreground">
                            {formatSpaceRentalHours(
                              quoteResult.quote.billedHours,
                            )}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <dt>每小時費用</dt>
                          <dd className="text-right font-medium text-foreground">
                            {formatNtDollar(quoteResult.quote.hourlyRate)}
                          </dd>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <dt>適用價格類型</dt>
                          <dd className="text-right font-medium text-gold">
                            {quoteResult.quote.priceTypeLabel}
                          </dd>
                        </div>
                        {quoteResult.quote.discountAmount > 0 ? (
                          <div className="flex items-start justify-between gap-4">
                            <dt>優惠金額</dt>
                            <dd className="text-right font-medium text-foreground">
                              {formatNtDollar(quoteResult.quote.discountAmount)}
                            </dd>
                          </div>
                        ) : null}
                        <div className="flex items-end justify-between gap-4 border-t border-gold/20 pt-3">
                          <dt className="font-medium text-foreground">
                            預估租借總金額
                          </dt>
                          <dd className="font-display text-2xl font-semibold tabular-nums text-gold sm:text-3xl">
                            {formatNtDollar(quoteResult.quote.estimatedTotal)}
                          </dd>
                        </div>
                      </>
                    ) : null}
                  </dl>
                ) : null}
                {quoteResult?.ok &&
                quoteResult.quote.durationHours < SPACE_MIN_BILLED_HOURS ? (
                  <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm leading-relaxed text-gold">
                    {inquiry.underMinBillingNotice}
                  </p>
                ) : null}
                {quoteResult?.ok ? null : (
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {quoteResult && !quoteResult.ok
                      ? quoteResult.error
                      : "請選擇租借類別、日期與起迄時間後，系統會自動試算費用。"}
                  </p>
                )}
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  {inquiry.estimateDisclaimer}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {inquiry.advancePaymentNote}
                </p>
              </div>

              <PublicFormProtection
                honeypot={honeypot}
                onHoneypotChange={setHoneypot}
                onTokenChange={setTurnstileToken}
                resetKey={resetKey}
              />

              {error ? (
                <p className="mt-5 text-sm text-red-600">{error}</p>
              ) : null}

              {success ? (
                <div className="mt-5 space-y-2 text-sm text-foreground">
                  <p className="font-medium">{inquiry.successMessage.title}</p>
                  <p className="leading-relaxed text-muted">
                    {inquiry.successMessage.description}
                  </p>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isPending}
                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-medium text-white transition hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isPending ? "送出中…" : inquiry.submitButtonLabel}
              </button>

              <p className="mt-4 text-xs leading-relaxed text-mist">
                {inquiry.submitDisclaimer}
              </p>
            </form>
          </FadeIn>
        </div>
      </section>

      <section className="bg-foreground py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 text-center md:px-8">
          <FadeIn>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {footerCta.title}
            </h2>
            <p className="mt-3 text-sm text-white/70 sm:text-base">
              {footerCta.subtitle}
            </p>
            <Link
              href="#inquiry"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-medium text-white transition hover:bg-gold-light"
            >
              {footerCta.buttonLabel}
            </Link>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
