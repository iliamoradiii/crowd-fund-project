import {
  ArrowUpLeft,
  Coins,
  LifeBuoy,
  TrendingUp,
  Wallet,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { formatPercent, formatPersianNumber } from "@/lib/formatters";
import type { DashboardTab } from "@/components/shared/Navbar";

interface OverviewSectionProps {
  onChangeTab: (tab: DashboardTab) => void;
  onOpenChargeWallet: () => void;
  onGoToWebsiteProjects: () => void;
}

export function OverviewSection({
  onChangeTab,
  onOpenChargeWallet,
  onGoToWebsiteProjects,
}: OverviewSectionProps) {
  const { projects, state, getEffectiveSharePrice } = usePlatform();

  const totalTokens = state.holdings.reduce((sum, h) => sum + h.tokensOwned, 0);
  const holdingsCurrentValue = state.holdings.reduce((sum, h) => {
    return sum + h.tokensOwned * getEffectiveSharePrice(h.projectId);
  }, 0);
  const holdingsCostBasis = state.holdings.reduce((sum, h) => {
    return sum + h.tokensOwned * h.avgPurchasePriceUsd;
  }, 0);
  const realizedYield = state.holdings.reduce((sum, h) => sum + h.realizedYieldUsd, 0);
  const unrealizedPnl = holdingsCurrentValue - holdingsCostBasis;
  const totalPnl = realizedYield + unrealizedPnl;
  const totalPnlPercent = holdingsCostBasis > 0 ? (totalPnl / holdingsCostBasis) * 100 : 0;
  const totalAccountEquity = state.walletBalanceUsd + holdingsCurrentValue;

  const openTicketsCount = state.tickets.filter((t) => t.status !== "closed").length;

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-l from-teal-50 via-background to-amber-50/50 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-foreground">
              خوش آمدید، {state.profile.fullName}
            </h2>
            <Badge variant="success">احراز هویت تاییدشده</Badge>
            <Badge variant={state.variablePriceSimulationActive ? "info" : "warning"}>
              {state.variablePriceSimulationActive
                ? "حالت شبیه‌ساز قیمت متغیر فعال است"
                : "نرخ فعلی سهام: ثابت $1.00"}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            نمای یکپارچه دارایی‌های توکنایزشده ساختمانی، سود و زیان لحظه‌ای و وضعیت کیف پول شما.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button size="sm" onClick={onOpenChargeWallet}>
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>شارژ کیف پول</span>
          </Button>
          <Button size="sm" variant="outline" onClick={onGoToWebsiteProjects}>
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>خرید سهام پروژه جدید</span>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardDescription>ارزش کل حساب (سهام + کیف پول)</CardDescription>
            <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <UsdValue amount={totalAccountEquity} className="text-2xl font-extrabold text-foreground" />
            <p className="text-xs text-muted-foreground">
              ارزش سبد توکن: <UsdValue amount={holdingsCurrentValue} className="font-semibold text-foreground" />
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardDescription>کل سهام و توکن‌های شما</CardDescription>
            <div className="h-9 w-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Coins className="h-4 w-4" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-extrabold text-foreground tabular-nums">
              {formatPersianNumber(totalTokens)} <span className="text-sm font-medium text-muted-foreground">توکن</span>
            </div>
            <p className="text-xs text-muted-foreground">
              در {formatPersianNumber(state.holdings.length)} پروژه ساختمانی و تجاری
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardDescription>سود و زیان کل (نقدی + ارزش)</CardDescription>
            <div className="h-9 w-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="flex items-baseline gap-2">
              <UsdValue
                amount={totalPnl}
                showSign
                className={`text-2xl font-extrabold ${
                  totalPnl >= 0 ? "text-emerald-700" : "text-destructive"
                }`}
              />
              <Badge variant={totalPnl >= 0 ? "success" : "destructive"} className="tabular-nums">
                {formatPercent(totalPnlPercent, true)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              سود واریزشده: <UsdValue amount={realizedYield} showSign className="font-semibold text-emerald-700" />
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardDescription>موجودی قابل سرمایه‌گذاری</CardDescription>
            <div className="h-9 w-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
              <LifeBuoy className="h-4 w-4" aria-hidden="true" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <UsdValue amount={state.walletBalanceUsd} className="text-2xl font-extrabold text-primary" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>تیکت‌های باز: {formatPersianNumber(openTicketsCount)}</span>
              <button
                type="button"
                onClick={() => onChangeTab("tickets")}
                className="text-primary font-medium hover:underline"
              >
                مشاهده تیکت‌ها
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Allocation & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">ترکیب سبد سهام و توکن‌ها</CardTitle>
              <CardDescription>توزیع دارایی در پروژه‌های ساختمانی و تجاری</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onChangeTab("holdings")}>
              <span>مدیریت توکن‌ها</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.holdings.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-muted-foreground">هنوز توکنی در سبد خود ندارید.</p>
                <Button size="sm" onClick={onGoToWebsiteProjects}>
                  شروع سرمایه‌گذاری با $1.00
                </Button>
              </div>
            ) : (
              state.holdings.map((h) => {
                const project = projects.find((p) => p.id === h.projectId);
                if (!project) return null;
                const price = getEffectiveSharePrice(project.id);
                const val = h.tokensOwned * price;
                const weight =
                  holdingsCurrentValue > 0 ? Math.round((val / holdingsCurrentValue) * 100) : 0;

                return (
                  <div key={h.projectId} className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0 flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[11px] shrink-0">
                          <bdi dir="ltr">{project.tokenSymbol}</bdi>
                        </Badge>
                        <span className="font-medium truncate">{project.title}</span>
                      </div>
                      <div className="shrink-0 text-end">
                        <UsdValue amount={val} className="font-bold text-foreground" />
                        <span className="text-xs text-muted-foreground ms-2 tabular-nums">
                          ({formatPercent(weight)})
                        </span>
                      </div>
                    </div>
                    <Progress value={weight} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">آخرین تراکنش‌ها</CardTitle>
              <CardDescription>تازه‌ترین رویدادهای مالی کیف پول</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onChangeTab("wallet")}>
              <span>همه تراکنش‌ها</span>
              <ArrowUpLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-secondary/30 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-foreground truncate">
                    {tx.title}
                  </p>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {tx.dateJalali} • <bdi dir="ltr">{tx.txRef}</bdi>
                  </span>
                </div>
                <UsdValue
                  amount={tx.amountUsd}
                  showSign
                  className={`text-sm font-bold shrink-0 ${
                    tx.amountUsd >= 0 ? "text-emerald-700" : "text-foreground"
                  }`}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
