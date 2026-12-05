import {
  ArrowRight,
  Coins,
  LayoutDashboard,
  LifeBuoy,
  TrendingUp,
  UserCircle2,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OverviewSection } from "@/components/dashboard/OverviewSection";
import { HoldingsSection } from "@/components/dashboard/HoldingsSection";
import { PnlSection } from "@/components/dashboard/PnlSection";
import { WalletSection } from "@/components/dashboard/WalletSection";
import { TicketsSection } from "@/components/dashboard/TicketsSection";
import { ProfileSection } from "@/components/dashboard/ProfileSection";
import { usePlatform } from "@/context/PlatformContext";
import { formatPersianNumber } from "@/lib/formatters";
import type { DashboardTab } from "@/components/shared/Navbar";
import type { RealEstateProject } from "@/types/platform";

interface DashboardShellProps {
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  onBackToWebsite: () => void;
  onOpenChargeWallet: () => void;
  onOpenProjectBuy: (project: RealEstateProject) => void;
}

export function DashboardShell({
  activeTab,
  onChangeTab,
  onBackToWebsite,
  onOpenChargeWallet,
  onOpenProjectBuy,
}: DashboardShellProps) {
  const { state } = usePlatform();
  const openTicketsCount = state.tickets.filter((t) => t.status !== "closed").length;

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "نمای کلی", icon: LayoutDashboard },
    { id: "holdings", label: "سهام و توکن‌ها", icon: Coins },
    { id: "pnl", label: "سود و زیان", icon: TrendingUp },
    { id: "wallet", label: "کیف پول", icon: Wallet },
    { id: "tickets", label: "تیکت‌های پشتیبانی", icon: LifeBuoy, badge: openTicketsCount },
    { id: "profile", label: "پروفایل کاربری", icon: UserCircle2 },
  ];

  return (
    <div className="container py-6 sm:py-8 flex-1">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-sm space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <Badge
                      variant={active ? "secondary" : "warning"}
                      className="text-[11px] px-2 py-0 tabular-nums"
                    >
                      {formatPersianNumber(item.badge)}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={onBackToWebsite}
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به وبسایت پروژه‌ها</span>
          </Button>
        </aside>

        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden overflow-x-auto pb-1">
          <div className="inline-flex gap-2 min-w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Panel Content */}
        <section className="lg:col-span-9 min-w-0">
          {activeTab === "overview" && (
            <OverviewSection
              onChangeTab={onChangeTab}
              onOpenChargeWallet={onOpenChargeWallet}
              onGoToWebsiteProjects={onBackToWebsite}
            />
          )}
          {activeTab === "holdings" && (
            <HoldingsSection
              onOpenProjectBuy={onOpenProjectBuy}
              onGoToWebsiteProjects={onBackToWebsite}
            />
          )}
          {activeTab === "pnl" && <PnlSection />}
          {activeTab === "wallet" && (
            <WalletSection onOpenChargeWallet={onOpenChargeWallet} />
          )}
          {activeTab === "tickets" && <TicketsSection />}
          {activeTab === "profile" && <ProfileSection />}
        </section>
      </div>
    </div>
  );
}
