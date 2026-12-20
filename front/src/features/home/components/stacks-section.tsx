import type { AppLocale } from "@/features/i18n/config/locales";
import { getDictionary } from "@/features/i18n/dictionaries/get-dictionary";
import { StacksMarqueeStrip } from "@/features/scroll/components/stacks-marquee-strip";

type StacksSectionProps = {
  locale: AppLocale;
};

export function StacksSection({ locale }: StacksSectionProps) {
  const d = getDictionary(locale);

  return (
    <section
      id="stacks"
      aria-label={d.meta.stacksMarqueeAria}
      className="border-y border-black/5 bg-surface dark:border-white/10 dark:bg-ink"
    >
      <div className="container mx-auto overflow-hidden px-4">
        <StacksMarqueeStrip />
      </div>
    </section>
  );
}
