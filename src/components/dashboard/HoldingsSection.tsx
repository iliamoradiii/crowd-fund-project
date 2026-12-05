import * as React from "react";
import {
  ArrowLeftRight,
  Award,
  Check,
  Coins,
  Copy,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { formatPercent, formatPersianNumber, shortenHash } from "@/lib/formatters";
import type { RealEstateProject, UserHolding } from "@/types/platform";

interface HoldingsSectionProps {
  onOpenProjectBuy: (project: RealEstateProject) => void;
  onGoToWebsiteProjects: () => void;
}

export function HoldingsSection({
  onOpenProjectBuy,
  onGoToWebsiteProjects,
}: HoldingsSectionProps) {
  const { projects, state, getEffectiveSharePrice, sellTokens } = usePlatform();
  const [certItem, setCertItem] = React.useState<{
    holding: UserHolding;
    project: RealEstateProject;
  } | null>(null);
  const [sellTarget, setSellTarget] = React.useState<{
    holding: UserHolding;
    project: RealEstateProject;
  } | null>(null);
  const [sellCount, setSellCount] = React.useState("100");
  const [sellError, setSellError] = React.useState<string | null>(null);
  const [copiedTx, setCopiedTx] = React.useState(false);

  const openSellModal = (holding: UserHolding, project: RealEstateProject) => {
    setSellTarget({ holding, project });
    setSellCount(String(Math.min(100, holding.tokensOwned)));
    setSellError(null);
  };

  const handleConfirmSell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellTarget) return;
    const count = Math.floor(Number(sellCount) || 0);
    const res = sellTokens(sellTarget.project.id, count);
    if (!res.ok) {
      setSellError(res.error ?? "خطا در فروش سهم");
      return;
    }
    setSellTarget(null);
  };

  const handleCopyTx = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedTx(true);
    setTimeout(() => setCopiedTx(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">سهام و توکن‌های من</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {state.variablePriceSimulationActive
              ? "نمایش ارزش سبد بر اساس شبیه‌سازی قیمت متغیر NAV"
              : "قیمت فعلی هر سهم در فاز عرضه اولیه ثابت $1.00 محاسبه می‌شود (قابل تغییر در فازهای آتی)."}
          </p>
        </div>
        <Button onClick={onGoToWebsiteProjects} size="sm">
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>خرید سهم پروژه جدید</span>
        </Button>
      </div>

      {state.holdings.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Coins className="h-10 w-10 text-muted-foreground mx-auto" aria-hidden="true" />
          <h3 className="text-lg font-semibold">هنوز هیچ سهم یا توکنی خریداری نکرده‌اید</h3>
          <p className="text-sm text-muted-foreground">
            می‌توانید از پروژه‌های ساختمانی و مراکز تجاری با قیمت فعلی هر سهم $1.00 شروع کنید.
          </p>
          <Button onClick={onGoToWebsiteProjects}>مشاهده پروژه‌ها</Button>
        </Card>
      ) : (
        <>
          {/* Desktop RTL Sticky-Column Table */}
          <div className="hidden md:block relative w-full overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full text-right text-sm border-collapse">
              <thead className="bg-secondary/70 text-xs text-muted-foreground border-b border-border">
                <tr>
                  <th
                    scope="col"
                    className="sticky start-0 z-10 bg-secondary/95 px-4 py-3.5 font-semibold shadow-[-1px_0_0_0_hsl(var(--border))]"
                  >
                    پروژه / نماد توکن
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-left">
                    تعداد سهم
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-left">
                    قیمت خرید
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-left">
                    قیمت فعلی سهم
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-left">
                    ارزش کل سهام
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-left">
                    سود نقدی + ارزش
                  </th>
                  <th
                    scope="col"
                    className="sticky end-0 z-10 bg-secondary/95 px-4 py-3.5 font-semibold text-left shadow-[1px_0_0_0_hsl(var(--border))]"
                  >
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {state.holdings.map((holding) => {
                  const project = projects.find((p) => p.id === holding.projectId);
                  if (!project) return null;
                  const currentPrice = getEffectiveSharePrice(project.id);
                  const currentValue = holding.tokensOwned * currentPrice;
                  const costBasis = holding.tokensOwned * holding.avgPurchasePriceUsd;
                  const totalPnl =
                    currentValue - costBasis + holding.realizedYieldUsd;
                  const pnlPct = costBasis > 0 ? (totalPnl / costBasis) * 100 : 0;

                  return (
                    <tr
                      key={holding.projectId}
                      className="hover:bg-secondary/30 transition-colors"
                    >
                      <td className="sticky start-0 z-10 bg-card px-4 py-3.5 shadow-[-1px_0_0_0_hsl(var(--border))] min-w-[240px]">
                        <div className="font-semibold text-foreground">{project.title}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="font-mono text-[11px]">
                            <bdi dir="ltr">{project.tokenSymbol}</bdi>
                          </Badge>
                          <span className="text-xs text-muted-foreground">{project.city}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap font-bold tabular-nums">
                        {formatPersianNumber(holding.tokensOwned)}
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <UsdValue amount={holding.avgPurchasePriceUsd} className="text-muted-foreground" />
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <div className="flex flex-col items-end">
                          <UsdValue amount={currentPrice} className="font-bold text-primary" />
                          {!state.variablePriceSimulationActive && (
                            <span className="text-[10px] text-amber-700">ثابت فعلی</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <UsdValue amount={currentValue} className="font-bold text-foreground" />
                      </td>
                      <td className="px-4 py-3.5 text-left whitespace-nowrap">
                        <div className="flex flex-col items-end">
                          <UsdValue
                            amount={totalPnl}
                            showSign
                            className={`font-bold ${
                              totalPnl >= 0 ? "text-emerald-700" : "text-destructive"
                            }`}
                          />
                          <span
                            className={`text-[11px] tabular-nums ${
                              totalPnl >= 0 ? "text-emerald-700" : "text-destructive"
                            }`}
                          >
                            {formatPercent(pnlPct, true)}
                          </span>
                        </div>
                      </td>
                      <td className="sticky end-0 z-10 bg-card px-4 py-3.5 text-left whitespace-nowrap shadow-[1px_0_0_0_hsl(var(--border))]">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCertItem({ holding, project })}
                            title="مشاهده گواهی توکن"
                          >
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>گواهی</span>
                          </Button>
                          {project.status !== "completed" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => onOpenProjectBuy(project)}
                            >
                              خرید بیشتر
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openSellModal(holding, project)}
                            className="text-amber-800 hover:bg-amber-50"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>فروش</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card Stack */}
          <div className="md:hidden space-y-3">
            {state.holdings.map((holding) => {
              const project = projects.find((p) => p.id === holding.projectId);
              if (!project) return null;
              const currentPrice = getEffectiveSharePrice(project.id);
              const currentValue = holding.tokensOwned * currentPrice;
              const costBasis = holding.tokensOwned * holding.avgPurchasePriceUsd;
              const totalPnl = currentValue - costBasis + holding.realizedYieldUsd;
              const pnlPct = costBasis > 0 ? (totalPnl / costBasis) * 100 : 0;

              return (
                <Card key={holding.projectId}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="text-base truncate">{project.title}</CardTitle>
                        <CardDescription className="text-xs">{project.city}</CardDescription>
                      </div>
                      <Badge variant="outline" className="font-mono text-[11px] shrink-0">
                        <bdi dir="ltr">{project.tokenSymbol}</bdi>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-xs border-y border-border/60 py-3">
                      <div>
                        <span className="text-muted-foreground block">تعداد توکن</span>
                        <span className="font-bold text-sm tabular-nums">
                          {formatPersianNumber(holding.tokensOwned)} سهم
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">قیمت فعلی سهم</span>
                        <UsdValue amount={currentPrice} className="font-bold text-sm text-primary" />
                      </div>
                      <div>
                        <span className="text-muted-foreground block">ارزش فعلی</span>
                        <UsdValue amount={currentValue} className="font-bold text-sm" />
                      </div>
                      <div>
                        <span className="text-muted-foreground block">سود و زیان کل</span>
                        <UsdValue
                          amount={totalPnl}
                          showSign
                          className={`font-bold text-sm ${
                            totalPnl >= 0 ? "text-emerald-700" : "text-destructive"
                          }`}
                        />{" "}
                        <span className="text-[11px] text-muted-foreground">
                          ({formatPercent(pnlPct, true)})
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setCertItem({ holding, project })}
                      >
                        گواهی توکن
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => openSellModal(holding, project)}
                      >
                        فروش سهم
                      </Button>
                      {project.status !== "completed" && (
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => onOpenProjectBuy(project)}
                        >
                          خرید توکن بیشتر
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Token Certificate Dialog */}
      <Dialog open={!!certItem} onOpenChange={(o) => !o && setCertItem(null)}>
        <DialogContent className="max-w-lg">
          {certItem && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>گواهی دیجیتال مالکیت توکن (RWA)</span>
                </DialogTitle>
                <DialogDescription>
                  ثبت‌شده روی شبکه <bdi dir="ltr">{certItem.project.blockchainNetwork}</bdi> با استاندارد{" "}
                  <bdi dir="ltr">{certItem.project.tokenStandard}</bdi>
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">نام مالک (احرازشده):</span>
                  <span className="font-bold">{state.profile.fullName}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">پروژه:</span>
                  <span className="font-semibold">{certItem.project.title}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">تعداد سهام / توکن:</span>
                  <span className="font-bold text-primary tabular-nums">
                    {formatPersianNumber(certItem.holding.tokensOwned)} <bdi dir="ltr">{certItem.project.tokenSymbol}</bdi>
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">میانگین قیمت خرید هر سهم:</span>
                  <UsdValue amount={certItem.holding.avgPurchasePriceUsd} className="font-semibold" />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">آخرین تاریخ خرید:</span>
                  <span className="font-mono">{certItem.holding.lastPurchaseJalali}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">شناسه تراکنش (TX Hash):</span>
                  <button
                    type="button"
                    onClick={() => handleCopyTx(certItem.holding.txHash)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-background px-2 py-1 border border-border font-mono text-xs"
                  >
                    <bdi dir="ltr">{shortenHash(certItem.holding.txHash, 8, 6)}</bdi>
                    {copiedTx ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCertItem(null)}>
                  بستن
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Sell Tokens Modal */}
      <Dialog open={!!sellTarget} onOpenChange={(o) => !o && setSellTarget(null)}>
        <DialogContent className="max-w-md">
          {sellTarget && (
            <form onSubmit={handleConfirmSell} className="space-y-4">
              <DialogHeader>
                <DialogTitle>واگذاری سهم در بازار ثانویه</DialogTitle>
                <DialogDescription>
                  فروش توکن <bdi dir="ltr" className="font-mono font-semibold">{sellTarget.project.tokenSymbol}</bdi> و واریز فوری معادل دلاری به کیف پول شما.
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl bg-secondary/50 p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">دارایی قابل فروش:</span>
                  <span className="font-bold tabular-nums">
                    {formatPersianNumber(sellTarget.holding.tokensOwned)} توکن
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">نرخ فروش هر سهم:</span>
                  <UsdValue
                    amount={getEffectiveSharePrice(sellTarget.project.id)}
                    className="font-bold text-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sell-token-amount">تعداد توکن جهت فروش</Label>
                <Input
                  id="sell-token-amount"
                  type="number"
                  min={1}
                  max={sellTarget.holding.tokensOwned}
                  dir="ltr"
                  value={sellCount}
                  onChange={(e) => {
                    setSellCount(e.target.value);
                    setSellError(null);
                  }}
                  className="text-left font-mono font-bold"
                />
              </div>

              <div className="rounded-xl border border-border p-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">مبلغ دریافتی به کیف پول:</span>
                <UsdValue
                  amount={
                    (Math.max(0, Math.floor(Number(sellCount) || 0))) *
                    getEffectiveSharePrice(sellTarget.project.id)
                  }
                  className="font-extrabold text-emerald-700"
                />
              </div>

              {sellError && (
                <p role="alert" className="text-xs text-destructive font-medium">
                  {sellError}
                </p>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSellTarget(null)}>
                  انصراف
                </Button>
                <Button type="submit">تایید فروش و واریز به کیف پول</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
