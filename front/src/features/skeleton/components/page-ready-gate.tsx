"use client";

import { PageSkeleton } from "@/features/skeleton/components/page-skeleton";
import { pageAssetsStatus } from "@/features/skeleton/lib/page-assets";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const FAILED_GRACE_MS = 600;
const STALL_MS = 60000;
const SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

function promoteLazyImages(root: ParentNode) {
  for (const image of root.querySelectorAll("img")) {
    if (image.loading === "lazy") image.loading = "eager";
  }
}

export function PageReadyGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const [status, setStatus] = useState<"pending" | "ready" | "failed">(
    "pending",
  );

  if (pathname !== trackedPathname) {
    setTrackedPathname(pathname);
    setStatus("pending");
  }

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let timer = 0;
    let failedSince: number | null = null;
    let progressKey = "";
    let lastProgressAt = performance.now();

    const tick = () => {
      if (cancelled) return;
      window.clearTimeout(timer);
      promoteLazyImages(root);
      const images = [...root.querySelectorAll("img")].map((image) => ({
        complete: image.complete,
        naturalWidth: image.naturalWidth,
      }));
      const fontsReady = document.fonts.status === "loaded";
      const next = pageAssetsStatus(images, fontsReady);
      const nextProgressKey = `${fontsReady}:${images
        .map((image) => `${image.complete ? 1 : 0}:${image.naturalWidth}`)
        .join(",")}`;

      if (nextProgressKey !== progressKey) {
        progressKey = nextProgressKey;
        lastProgressAt = performance.now();
      }

      if (next === "ready") {
        setStatus("ready");
        return;
      }

      if (next === "failed") {
        failedSince ??= performance.now();
        if (performance.now() - failedSince >= FAILED_GRACE_MS) {
          setStatus("failed");
          return;
        }
      } else {
        failedSince = null;
      }

      if (performance.now() - lastProgressAt >= STALL_MS) {
        setStatus("failed");
        return;
      }

      timer = window.setTimeout(tick, 80);
    };

    const frame = requestAnimationFrame(() => {
      tick();
      void document.fonts.ready.then(() => {
        if (!cancelled) tick();
      });
    });
    const observer = new MutationObserver(() => {
      if (!cancelled) tick();
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (status === "ready") return;

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
      window.scrollTo(scrollX, scrollY);
    }

    const stopScroll = (event: Event) => {
      event.preventDefault();
    };
    const stopKeys = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("[role='status']")) return;
      if (SCROLL_KEYS.has(event.key)) event.preventDefault();
    };

    window.addEventListener("wheel", stopScroll, { passive: false });
    window.addEventListener("touchmove", stopScroll, { passive: false });
    window.addEventListener("keydown", stopKeys);

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      window.removeEventListener("wheel", stopScroll);
      window.removeEventListener("touchmove", stopScroll);
      window.removeEventListener("keydown", stopKeys);
    };
  }, [status]);

  const isClient = useIsClient();
  const covered = status !== "ready";

  return (
    <>
      <div
        ref={rootRef}
        data-page-cover={covered ? "" : undefined}
        className={covered ? "invisible" : undefined}
        suppressHydrationWarning
        {...(isClient && covered ? { inert: true, "aria-hidden": true } : {})}
      >
        {children}
      </div>
      {covered ? <PageSkeleton failed={status === "failed"} /> : null}
      <noscript>
        <style>{`
          [data-page-cover] { visibility: visible !important; }
          [data-page-skeleton] { display: none !important; }
        `}</style>
      </noscript>
    </>
  );
}
