"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { skeletonKind } from "@/features/skeleton/lib/page-assets";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function Bone({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse bg-black/10 motion-reduce:animate-none dark:bg-white/10 ${className}`}
    />
  );
}

function HeaderBones() {
  return (
    <div className="border-b border-black/10 dark:border-white/10">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Bone className="size-9 rounded-full" />
          <Bone className="hidden h-4 w-28 rounded-md sm:block" />
        </div>
        <div className="flex gap-2">
          <Bone className="size-10 rounded-md" />
          <Bone className="size-10 rounded-md" />
        </div>
      </div>
    </div>
  );
}

function HomeBones() {
  return (
    <div className="container mx-auto grid items-center gap-10 px-4 py-12 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex flex-col gap-4">
        <Bone className="h-16 w-4/5 rounded-md md:h-24" />
        <Bone className="h-16 w-3/5 rounded-md md:h-24" />
        <Bone className="mt-6 h-4 w-48 rounded-md" />
        <Bone className="h-4 w-64 rounded-md" />
        <div className="mt-4 flex gap-3">
          <Bone className="h-10 w-28 rounded-full" />
          <Bone className="h-10 w-28 rounded-full" />
          <Bone className="h-10 w-20 rounded-full" />
        </div>
      </div>
      <Bone className="mx-auto aspect-square w-full max-w-72 rounded-[1.75rem]" />
    </div>
  );
}

function ProjectsBones() {
  return (
    <div className="container mx-auto px-4 py-16">
      <Bone className="h-4 w-24 rounded-md" />
      <Bone className="mt-4 h-14 w-2/3 rounded-md" />
      <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Bone key={index} className="aspect-4/3 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function ProjectBones() {
  return (
    <div className="container mx-auto px-4 py-16">
      <Bone className="h-4 w-32 rounded-md" />
      <Bone className="mt-8 h-[46vh] w-full rounded-3xl" />
      <Bone className="mt-8 h-12 w-1/2 rounded-md" />
      <Bone className="mt-4 h-4 w-full rounded-md" />
      <Bone className="mt-2 h-4 w-4/5 rounded-md" />
    </div>
  );
}

function ContactBones() {
  return (
    <div className="container mx-auto px-4 py-16">
      <Bone className="h-14 w-48 rounded-md" />
      <div className="mt-12 grid gap-10 xl:grid-cols-2">
        <Bone className="h-80 rounded-3xl" />
        <div className="flex flex-col gap-4">
          {Array.from({ length: 5 }, (_, index) => (
            <Bone key={index} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function TextBones() {
  return (
    <div className="container mx-auto flex max-w-3xl flex-col gap-3 px-4 py-16">
      <Bone className="mb-4 h-12 w-2/3 rounded-md" />
      {Array.from({ length: 8 }, (_, index) => (
        <Bone key={index} className="h-4 w-full rounded-md" />
      ))}
    </div>
  );
}

export function PageSkeleton({ failed }: { failed: boolean }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const kind = skeletonKind(pathname);
  const isClient = useIsClient();

  return (
    <div
      data-page-skeleton=""
      className="fixed inset-0 z-200 overflow-hidden bg-white dark:bg-black"
      role="status"
      aria-live="polite"
      aria-busy={failed ? undefined : true}
      aria-label={t.a11y.loading}
      suppressHydrationWarning
    >
      {isClient ? (
        <>
          <HeaderBones />
          {kind === "home" ? <HomeBones /> : null}
          {kind === "projects" ? <ProjectsBones /> : null}
          {kind === "project" ? <ProjectBones /> : null}
          {kind === "contact" ? <ContactBones /> : null}
          {kind === "text" ? <TextBones /> : null}
        </>
      ) : null}
      {isClient && failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/85 px-6 text-center dark:bg-black/85">
          <p className="max-w-sm text-base text-black/70 dark:text-white/70">
            {t.a11y.loadingFailed}
          </p>
          <Button
            variant="main"
            size="sm"
            className="rounded-full"
            onClick={() => window.location.reload()}
          >
            {t.a11y.loadingRetry}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
