"use client";

import {
  registerGsap,
  ScrollTrigger,
} from "@/features/animations/lib/register-gsap";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ScrollRefresh() {
  const pathname = usePathname();

  useEffect(() => {
    registerGsap();
    const refresh = () => ScrollTrigger.refresh();
    const frame = requestAnimationFrame(refresh);
    window.addEventListener("load", refresh);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", refresh);
    };
  }, [pathname]);

  return null;
}
