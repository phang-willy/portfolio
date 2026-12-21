"use client";

import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/features/theme/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, useState } from "react";
import { createPortal } from "react-dom";
import { LuMenu, LuX } from "react-icons/lu";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function isCurrent(pathname: string, href: string) {
  if (href === "/" || href === "/en") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isClient = useIsClient();
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const homeHref = buildLocalizedPathname("/", locale);
  const links = [
    {
      href: buildLocalizedPathname("/projects", locale),
      label: t.nav.projects,
    },
    {
      href: buildLocalizedPathname("/contact", locale),
      label: t.nav.contact,
    },
  ];

  const [trackedPathname, setTrackedPathname] = useState(pathname);
  if (pathname !== trackedPathname) {
    setTrackedPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (media.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    closeOnDesktop();
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileMenuOpen]);

  const mobileMenu = (
    <>
      <div
        className={`fixed inset-0 z-100 bg-black/40 transition-opacity duration-300 md:hidden ${
          isMobileMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`fixed top-0 left-0 z-110 flex h-dvh w-72 flex-col overflow-y-auto border-r border-black/10 bg-white transition-transform duration-300 md:hidden dark:border-white/10 dark:bg-black ${
          isMobileMenuOpen
            ? "translate-x-0"
            : "pointer-events-none -translate-x-full"
        }`}
        aria-hidden={!isMobileMenuOpen}
        aria-modal={isMobileMenuOpen}
        role="dialog"
        aria-label={t.nav.openMenu}
        inert={!isMobileMenuOpen}
      >
        <div className="flex items-center justify-between border-b border-black/10 p-4 dark:border-white/10">
          <Link
            href={homeHref}
            className="font-oswald text-sm font-semibold uppercase tracking-[0.16em]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Willy Phang
          </Link>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label={t.nav.closeMenu}
          >
            <LuX className="size-4" />
          </Button>
        </div>
        <ul>
          {links.map((link) => (
            <li key={`mobile-${link.href}`}>
              <Link
                href={link.href}
                className={`block px-4 py-4 text-sm font-medium transition-colors duration-200 ${
                  isCurrent(pathname, link.href)
                    ? "bg-main text-white"
                    : "hover:bg-main hover:text-white"
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );

  return (
    <header className="sticky top-0 z-60 border-b border-black/10 bg-white/75 backdrop-blur-md dark:border-white/10 dark:bg-black/70">
      <div className="container mx-auto px-4">
        <nav className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Link href={homeHref} className="flex items-center gap-3">
              <span className="relative block size-9 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/15">
                <Image
                  src="/profile.webp"
                  alt=""
                  fill
                  sizes="36px"
                  loading="eager"
                  fetchPriority="low"
                  className="object-cover"
                />
              </span>
              <span className="hidden font-oswald text-sm font-semibold uppercase tracking-[0.16em] sm:inline">
                Willy Phang
              </span>
              <span className="sr-only">{t.nav.homeSr}</span>
            </Link>

            <ul className="hidden items-center gap-6 md:flex">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-sm font-medium transition-colors duration-200 ${
                      isCurrent(pathname, link.href)
                        ? "text-main"
                        : "hover:text-main"
                    }`}
                    aria-current={
                      isCurrent(pathname, link.href) ? "page" : undefined
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden"
              aria-label={t.nav.openMenu}
            >
              <LuMenu className="size-4" />
            </Button>
          </div>
        </nav>
      </div>

      {isClient ? createPortal(mobileMenu, document.body) : null}
    </header>
  );
};
