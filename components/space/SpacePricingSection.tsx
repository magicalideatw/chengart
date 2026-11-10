import type { ReactNode } from "react";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { spaceRentalContent } from "@/lib/data/space-rental";

type PricingPlan = (typeof spaceRentalContent.pricing.plans)[number];

function formatHourlyPrice(amount: number): string {
  return `NT$${amount.toLocaleString("zh-TW")}／小時`;
}

function PricingPlanCard({ plan }: { plan: PricingPlan }) {
  const { weekdayRateLabel, holidayRateLabel, minimumRentalLabel } =
    spaceRentalContent.pricing;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border/60 bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
      <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
        {plan.title}
      </h3>
      <p className="mt-2 text-sm text-muted">（{plan.audience}）</p>

      {"qualificationNote" in plan && plan.qualificationNote ? (
        <p className="mt-4 rounded-xl border border-border/80 bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
          {plan.qualificationNote}
        </p>
      ) : null}

      <div className="mt-6 flex-1 space-y-5 border-t border-border pt-5">
        <div>
          <p className="text-xs font-semibold leading-snug tracking-[0.04em] text-gold">
            {weekdayRateLabel}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-foreground sm:text-[1.65rem]">
            {formatHourlyPrice(plan.weekdayHourly)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold leading-snug tracking-[0.04em] text-gold [text-wrap:balance]">
            {holidayRateLabel}
          </p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-foreground sm:text-[1.65rem]">
            {formatHourlyPrice(plan.holidayHourly)}
          </p>
        </div>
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

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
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
