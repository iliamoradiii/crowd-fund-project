import * as React from "react";
import { PlatformProvider, usePlatform } from "@/context/PlatformContext";
import { Navbar, type AppView, type DashboardTab } from "@/components/shared/Navbar";
import { MainWebsite } from "@/components/website/MainWebsite";
import { ProjectDetailModal } from "@/components/website/ProjectDetailModal";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ChargeWalletModal } from "@/components/shared/ChargeWalletModal";
import { ToastHost } from "@/components/shared/ToastHost";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { RealEstateProject } from "@/types/platform";

function AppShell() {
  const { projects } = usePlatform();
  const [activeView, setActiveView] = React.useState<AppView>("website");
  const [dashboardTab, setDashboardTab] = React.useState<DashboardTab>("overview");
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);
  const [chargeWalletOpen, setChargeWalletOpen] = React.useState(false);

  const selectedProject = React.useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId]
  );

  const handleNavigateView = (view: AppView, tab?: DashboardTab) => {
    setActiveView(view);
    if (tab) {
      setDashboardTab(tab);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleScrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSelectProject = (project: RealEstateProject) => {
    setSelectedProjectId(project.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground" dir="rtl">
      <Navbar
        activeView={activeView}
        onNavigateView={handleNavigateView}
        onScrollToSection={handleScrollToSection}
        onOpenChargeWallet={() => setChargeWalletOpen(true)}
      />

      {activeView === "website" ? (
        <MainWebsite
          onSelectProject={handleSelectProject}
          onGoToDashboard={() => handleNavigateView("dashboard", "overview")}
          onOpenChargeWallet={() => setChargeWalletOpen(true)}
        />
      ) : (
        <DashboardShell
          activeTab={dashboardTab}
          onChangeTab={setDashboardTab}
          onBackToWebsite={() => {
            handleNavigateView("website");
            setTimeout(() => handleScrollToSection("projects"), 80);
          }}
          onOpenChargeWallet={() => setChargeWalletOpen(true)}
          onOpenProjectBuy={handleSelectProject}
        />
      )}

      <ProjectDetailModal
        project={selectedProject}
        open={!!selectedProject}
        onOpenChange={(open) => !open && setSelectedProjectId(null)}
        onOpenChargeWallet={() => setChargeWalletOpen(true)}
        onGoToHoldings={() => handleNavigateView("dashboard", "holdings")}
      />

      <ChargeWalletModal
        open={chargeWalletOpen}
        onOpenChange={setChargeWalletOpen}
      />

      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <TooltipProvider>
      <PlatformProvider>
        <AppShell />
      </PlatformProvider>
    </TooltipProvider>
  );
}
