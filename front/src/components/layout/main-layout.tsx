import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ScrollRefresh } from "@/features/animations/components/scroll-refresh";
import { PageReadyGate } from "@/features/skeleton/components/page-ready-gate";
import { ScrollToTopButton } from "@/features/scroll/components/scroll-to-top-button";

export const MainLayout = ({ children }: { children: ReactNode }) => {
  return (
    <PageReadyGate>
      <ScrollRefresh />
      <Header />
      <main className="z-0 grow">{children}</main>
      <ScrollToTopButton />
      <Footer />
    </PageReadyGate>
  );
};
