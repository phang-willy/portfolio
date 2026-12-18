type PageIntroProps = {
  kicker?: string;
  title: string;
  titleId: string;
  intro?: string;
};

export function PageIntro({ kicker, title, titleId, intro }: PageIntroProps) {
  return (
    <header className="flex max-w-3xl flex-col gap-4">
      {kicker ? (
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-main">
          {kicker}
        </p>
      ) : null}
      <h1
        id={titleId}
        className="font-oswald text-4xl font-bold uppercase leading-[0.95] md:text-6xl"
      >
        {title}
      </h1>
      {intro ? (
        <p className="max-w-2xl text-lg leading-8 text-black/65 dark:text-white/65">
          {intro}
        </p>
      ) : null}
    </header>
  );
}
