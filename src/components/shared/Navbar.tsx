import * as React from "react";
import { Building2, Coins, LayoutDashboard, Menu, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { formatPersianNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export type AppView = "website" | "dashboard";
export type DashboardTab = "overview" | "holdings" | "pnl" | "wallet" | "tickets" | "profile";

interface NavbarProps {
  activeView: AppView;
  onNavigateView: (view: AppView, tab?: DashboardTab) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenChargeWallet: () => void;
}

export function Navbar({
  activeView,
  onNavigateView,
  onScrollToSection,
  onOpenChargeWallet,
}: NavbarProps) {
  const { state } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const totalTokens = state.holdings.reduce((sum, h) => sum + h.tokensOwned, 0);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== "website") {
      onNavigateView("website");
      setTimeout(() => onScrollToSection(sectionId), 80);
    } else {
      onScrollToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigateView("website")}
          className="flex items-center gap-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg p-1"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shrink-0">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base text-foreground">بنیادتوکن</span>
              <Badge variant="success" className="hidden sm:inline-flex text-[10px] px-2 py-0">
                سهام ۱ دلاری
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              کرادفاندینگ و توکنایزیشن املاک
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="ناوبری اصلی" className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleLinkClick("hero")}
            className={cn(
              "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-secondary",
              activeView === "website" ? "text-primary font-semibold" : "text-muted-foreground"
            )}
          >
            صفحه اصلی
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("projects")}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            پروژه‌های ساختمانی
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("tokenization")}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            توکنایزیشن و قیمت‌گذاری
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("faq")}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            سوالات متداول
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenChargeWallet}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="شارژ سریع کیف پول"
          >
            <Wallet className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span className="text-muted-foreground">کیف پول:</span>
            <UsdValue amount={state.walletBalanceUsd} className="font-bold text-primary" />
          </button>

          <Button
            variant={activeView === "dashboard" ? "secondary" : "default"}
            size="sm"
            onClick={() =>
              onNavigateView(activeView === "dashboard" ? "website" : "dashboard", "overview")
            }
            className="h-10 px-3.5"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>{activeView === "dashboard" ? "مشاهده وبسایت" : "پنل کاربری"}</span>
            {activeView !== "dashboard" && totalTokens > 0 && (
              <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-[11px] tabular-nums">
                <Coins className="h-3 w-3" aria-hidden="true" />
                {formatPersianNumber(totalTokens)}
              </span>
            )}
          </Button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-border bg-background hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-expanded={mobileMenuOpen}
            aria-label="منوی موبایل"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 py-3 space-y-2">
          <div className="flex items-center justify-between rounded-lg bg-secondary/60 px-3 py-2.5 text-sm">
            <span className="text-muted-foreground">موجودی کیف پول:</span>
            <div className="flex items-center gap-2">
              <UsdValue amount={state.walletBalanceUsd} className="font-bold text-primary" />
              <Button size="sm" variant="outline" onClick={() => { setMobileMenuOpen(false); onOpenChargeWallet(); }}>
                شارژ
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleLinkClick("hero")}
              className="min-h-[44px] rounded-lg px-3 py-2 text-start text-sm font-medium hover:bg-secondary"
            >
              صفحه اصلی
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick("projects")}
              className="min-h-[44px] rounded-lg px-3 py-2 text-start text-sm font-medium hover:bg-secondary"
            >
              پروژه‌ها
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick("tokenization")}
              className="min-h-[44px] rounded-lg px-3 py-2 text-start text-sm font-medium hover:bg-secondary"
            >
              توکنایزیشن
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateView("dashboard", "overview");
              }}
              className="min-h-[44px] rounded-lg px-3 py-2 text-start text-sm font-semibold text-primary bg-primary/5 hover:bg-primary/10"
            >
              ورود به پنل کاربر
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
