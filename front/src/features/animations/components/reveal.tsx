"use client";

import {
  gsap,
  prefersReducedMotion,
  registerGsap,
  ScrollTrigger,
} from "@/features/animations/lib/register-gsap";
import {
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

function asElements(
  targets: HTMLElement | Array<HTMLElement>,
): Array<HTMLElement> {
  return Array.isArray(targets) ? targets : [targets];
}

function hasFocusedDescendant(targets: HTMLElement | Array<HTMLElement>) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) {
    return false;
  }

  return asElements(targets).some((element) => element.contains(active));
}

function bindMirrorReveal(
  targets: HTMLElement | Array<HTMLElement>,
  trigger: HTMLElement,
  {
    y,
    duration,
    delay = 0,
    stagger = 0,
    persist = false,
  }: {
    y: number;
    duration: number;
    delay?: number;
    stagger?: number;
    persist?: boolean;
  },
) {
  let shown = false;
  const elements = asElements(targets);

  gsap.set(targets, { opacity: 0, y, pointerEvents: "none" });

  const show = (offset: number) => {
    if (shown) return;
    shown = true;
    gsap.set(targets, { pointerEvents: "auto" });
    gsap.fromTo(
      targets,
      { opacity: 0, y: offset },
      {
        opacity: 1,
        y: 0,
        duration,
        delay,
        stagger,
        ease: "power3.out",
        overwrite: "auto",
      },
    );
  };

  const hide = (offset: number) => {
    if (hasFocusedDescendant(targets)) {
      return;
    }

    shown = false;
    gsap.killTweensOf(targets);
    gsap.set(targets, { opacity: 0, y: offset, pointerEvents: "none" });
  };

  const onFocusIn = () => {
    show(y);
  };

  for (const element of elements) {
    element.addEventListener("focusin", onFocusIn);
  }

  ScrollTrigger.create({
    trigger,
    start: "top 88%",
    end: "bottom 12%",
    onEnter: () => show(y),
    onEnterBack: () => show(-y),
  });

  if (!persist) {
    ScrollTrigger.create({
      trigger,
      start: "top bottom",
      end: "bottom top",
      onLeave: () => hide(-y),
      onLeaveBack: () => hide(y),
    });
  }

  return () => {
    for (const element of elements) {
      element.removeEventListener("focusin", onFocusIn);
    }
  };
}

type RevealTag = "div" | "section" | "li";

type RevealProps = {
  as?: RevealTag;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
  persist?: boolean;
} & Pick<
  HTMLAttributes<HTMLElement>,
  "id" | "aria-label" | "aria-labelledby" | "role"
>;

export function Reveal({
  as = "div",
  children,
  className,
  delay = 0,
  y = 28,
  immediate = false,
  persist = false,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let cleanupReveal = () => {};
    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          el,
          { opacity: 0, y },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay,
            ease: "power3.out",
          },
        );
        return;
      }

      cleanupReveal = bindMirrorReveal(el, el, {
        y,
        duration: 0.8,
        delay,
        persist,
      });
    }, el);

    return () => {
      cleanupReveal();
      ctx.revert();
    };
  }, [delay, immediate, persist, y]);

  if (as === "section") {
    return (
      <section
        ref={ref as Ref<HTMLElement>}
        className={className}
        {...rest}
      >
        {children}
      </section>
    );
  }

  if (as === "li") {
    return (
      <li ref={ref as Ref<HTMLLIElement>} className={className} {...rest}>
        {children}
      </li>
    );
  }

  return (
    <div ref={ref as Ref<HTMLDivElement>} className={className} {...rest}>
      {children}
    </div>
  );
}

type RevealGroupProps = {
  as?: "div" | "ul";
  children: ReactNode;
  className?: string;
  stagger?: number;
  id?: string;
};

export function RevealGroup({
  as = "div",
  children,
  className,
  stagger = 0.08,
  id,
}: RevealGroupProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    let cleanupReveal = () => {};
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-reveal-item]", root);
      if (items.length === 0) return;

      cleanupReveal = bindMirrorReveal(items, root, {
        y: 24,
        duration: 0.7,
        stagger,
      });
    }, root);

    return () => {
      cleanupReveal();
      ctx.revert();
    };
  }, [stagger]);

  if (as === "ul") {
    return (
      <ul ref={ref as Ref<HTMLUListElement>} id={id} className={className}>
        {children}
      </ul>
    );
  }

  return (
    <div ref={ref as Ref<HTMLDivElement>} id={id} className={className}>
      {children}
    </div>
  );
}
