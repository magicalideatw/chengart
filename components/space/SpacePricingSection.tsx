import type { ReactNode } from "react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { spaceRentalContent } from "@/lib/data/space-rental";

type PricingPlan = (typeof spaceRentalContent.pricing.plans)[number];

function formatHourlyPrice(amount: number): string {
  return `NT$${amount.toLocaleString("zh-TW")}／小時`;
}

function RateBlock({
  label,
  regularAmount,
  advanceAmount,
}: {
  label: string;
  regularAmount: number;
  advanceAmount: number;
}) {
  const { regularPriceLabel, advancePriceLabel, savingsLabel } =
    spaceRentalContent.pricing;
  const savings = regularAmount - advanceAmount;

  return (
    <div className="flex h-full flex-col">
      <p className="text-xs font-semibold leading-snug tracking-[0.04em] text-gold [text-wrap:balance] sm:min-h-[2.25rem]">
        {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {regularPriceLabel}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-muted">
        {formatHourlyPrice(regularAmount)}
      </p>
      <div className="mt-3 rounded-xl border border-gold/30 bg-gold-soft px-3 py-3">
        <p className="text-xs font-medium text-gold">{advancePriceLabel}</p>
        <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-gold sm:text-[1.65rem]">
          {formatHourlyPrice(advanceAmount)}
        </p>
        <p className="mt-1 text-sm font-medium text-gold">
          {savingsLabel} NT${savings.toLocaleString("zh-TW")}
        </p>
      </div>
    </div>
  );
}

function PricingPlanCard({ plan }: { plan: PricingPlan }) {
  const { weekdayRateLabel, holidayRateLabel, minimumRentalLabel } =
    spaceRentalContent.pricing;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border/60 bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <div className="sm:min-h-[18.5rem]">
        <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
          {plan.title}
        </h3>
        <p className="mt-2 text-sm text-muted">（{plan.audience}）</p>

        {"qualificationNote" in plan && plan.qualificationNote ? (
          <div className="mt-4 space-y-2 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-sm leading-relaxed text-muted">
            {plan.qualificationNote.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid flex-1 grid-rows-2 gap-5 border-t border-border pt-5">
        <RateBlock
          label={weekdayRateLabel}
          regularAmount={plan.weekdayHourly}
          advanceAmount={plan.weekdayAdvanceHourly}
        />
        <RateBlock
          label={holidayRateLabel}
          regularAmount={plan.holidayHourly}
          advanceAmount={plan.holidayAdvanceHourly}
        />
      </div>

      <p className="mt-5 border-t border-border/60 pt-4 text-sm font-medium text-foreground">
        {minimumRentalLabel}
      </p>
    </article>
  );
}

function PricingInfoBox({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface px-5 py-4 sm:px-6 sm:py-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export function SpacePricingSection() {
  const { pricing } = spaceRentalContent;

  return (
    <section className="bg-white py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <FadeIn>
          <SectionHeader
            label={pricing.label}
            title={pricing.title}
            description={pricing.description}
            align="center"
          />
        </FadeIn>

        <FadeIn className="mx-auto mt-8 max-w-3xl sm:mt-10" delay={0.06}>
          <div className="rounded-2xl border border-gold/30 bg-gold/5 px-5 py-4 sm:px-6 sm:py-5">
            <ul className="space-y-1.5 text-sm leading-relaxed text-muted">
              {pricing.advanceConditionNote.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </FadeIn>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {pricing.plans.map((plan, index) => (
            <FadeIn key={plan.id} delay={0.08 + index * 0.04}>
              <PricingPlanCard plan={plan} />
            </FadeIn>
          ))}
        </div>

        <FadeIn className="mx-auto mt-8 max-w-3xl space-y-4 sm:mt-10" delay={0.2}>
          <PricingInfoBox title={pricing.promoNotice.title}>
            <p>{pricing.promoNotice.description}</p>
          </PricingInfoBox>

          <PricingInfoBox title={pricing.rentalNotice.title}>
            <ul className="space-y-1.5">
              {pricing.rentalNotice.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </PricingInfoBox>
        </FadeIn>
      </div>
    </section>
  );
}
