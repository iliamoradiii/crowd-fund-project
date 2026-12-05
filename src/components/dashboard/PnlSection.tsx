import { SlidersHorizontal, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { MONTHLY_PNL_HISTORY } from "@/data/mockData";
import { formatPercent, formatPersianNumber } from "@/lib/formatters";

export function PnlSection() {
  const {
    projects,
    state,
    getEffectiveSharePrice,
    setVariableSimulation,
    setProjectSimulatedPrice,
  } = usePlatform();

  const totalCostBasis = state.holdings.reduce(
    (sum, h) => sum + h.tokensOwned * h.avgPurchasePriceUsd,
    0
  );
  const currentMarketValue = state.holdings.reduce(
    (sum, h) => sum + h.tokensOwned * getEffectiveSharePrice(h.projectId),
    0
  );
  const realizedYield = state.holdings.reduce((sum, h) => sum + h.realizedYieldUsd, 0);
  const unrealizedPnl = currentMarketValue - totalCostBasis;
  const totalNetPnl = realizedYield + unrealizedPnl;
  const totalRoiPct = totalCostBasis > 0 ? (totalNetPnl / totalCostBasis) * 100 : 0;

  const maxChartVal = Math.max(
    100,
    ...MONTHLY_PNL_HISTORY.map((d) => d.yieldUsd),
    Math.abs(unrealizedPnl)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">گزارش سود و زیان (P&L)</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            تفکیک سود نقدی حاصل از اجاره و مشارکت از سود/زیان تغییر قیمت هر سهم
          </p>
        </div>

        {/* Variable Share Price Simulator Toggle */}
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 shadow-sm">
          <Switch
            id="sim-variable-price"
            checked={state.variablePriceSimulationActive}
            onCheckedChange={setVariableSimulation}
          />
          <Label htmlFor="sim-variable-price" className="cursor-pointer text-xs sm:text-sm">
            شبیه‌ساز قیمت متغیر (NAV آتی)
          </Label>
        </div>
      </div>

      {/* Explanation / Simulator Controls */}
      <Card
        className={
          state.variablePriceSimulationActive
            ? "border-sky-200 bg-sky-50/40"
            : "border-amber-200 bg-amber-50/40"
        }
      >
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <SlidersHorizontal
              className={`h-5 w-5 shrink-0 mt-0.5 ${
                state.variablePriceSimulationActive ? "text-sky-700" : "text-amber-700"
              }`}
              aria-hidden="true"
            />
            <div className="space-y-1 text-xs sm:text-sm">
              {state.variablePriceSimulationActive ? (
                <>
                  <p className="font-semibold text-sky-950">
                    حالت شبیه‌سازی قیمت متغیر فعال است
                  </p>
                  <p className="text-sky-900/80 leading-relaxed">
                    در این حالت می‌توانید تغییر قیمت هر سهم را در فازهای ساخت یا نوسان بازار ثانویه
                    (سود یا زیان سرمایه‌ای) آزمایش کنید و اثر آن را روی سود و زیان کل ببینید.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-amber-950">
                    وضعیت واقعی فعلی: قیمت هر سهم ثابت $1.00 است
                  </p>
                  <p className="text-amber-900/85 leading-relaxed">
                    در فاز عرضه اولیه، قیمت تمام سهام روی <bdi dir="ltr" className="font-mono">$1.00</bdi> تثبیت شده و سود فعلی شما از محل عواید نقدی اجاره و مشارکت پروژه‌ها محاسبه می‌شود. برای تست سناریوهای سود و زیان قیمت متغیر، کلید «شبیه‌ساز قیمت متغیر» را روشن کنید.
                  </p>
                </>
              )}
            </div>
          </div>

          {state.variablePriceSimulationActive && state.holdings.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-sky-200/70">
              {state.holdings.map((h) => {
                const project = projects.find((p) => p.id === h.projectId);
                if (!project) return null;
                const simPrice = getEffectiveSharePrice(project.id);
                const pctDiff = ((simPrice - 1) / 1) * 100;
                return (
                  <div
                    key={h.projectId}
                    className="rounded-xl bg-background border border-border p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold truncate">{project.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <UsdValue amount={simPrice} className="font-bold text-primary" />
                        <span
                          className={`font-medium tabular-nums ${
                            pctDiff >= 0 ? "text-emerald-700" : "text-destructive"
                          }`}
                        >
                          ({formatPercent(pctDiff, true)})
                        </span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0.75"
                      max="1.60"
                      step="0.01"
                      value={simPrice}
                      aria-label={`قیمت شبیه‌سازی‌شده ${project.title}`}
                      onChange={(e) =>
                        setProjectSimulatedPrice(project.id, Number(e.target.value))
                      }
                      className="w-full accent-teal-700 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* P&L KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>سود نقدی محقق‌شده (اجاره و مشارکت)</CardDescription>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <UsdValue amount={realizedYield} showSign className="text-2xl font-extrabold text-emerald-700" />
            <Badge variant="success">واریز به کیف پول</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>سود یا زیان تغییر قیمت سهام (NAV)</CardDescription>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <UsdValue
              amount={unrealizedPnl}
              showSign
              className={`text-2xl font-extrabold ${
                unrealizedPnl > 0
                  ? "text-emerald-700"
                  : unrealizedPnl < 0
                    ? "text-destructive"
                    : "text-foreground"
              }`}
            />
            <Badge variant={unrealizedPnl >= 0 ? "secondary" : "destructive"}>
              {state.variablePriceSimulationActive ? "شبیه‌سازی متغیر" : "ثابت $1.00"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>برآیند سود و زیان خالص کل</CardDescription>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <UsdValue
              amount={totalNetPnl}
              showSign
              className={`text-2xl font-extrabold ${
                totalNetPnl >= 0 ? "text-emerald-700" : "text-destructive"
              }`}
            />
            <span
              className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${
                totalNetPnl >= 0 ? "text-emerald-700" : "text-destructive"
              }`}
            >
              {totalNetPnl >= 0 ? (
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-4 w-4" aria-hidden="true" />
              )}
              {formatPercent(totalRoiPct, true)}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">روند سود ماهانه (سال ۱۴۰۵)</CardTitle>
          <CardDescription>
            مجموع عواید توزیع‌شده ماهانه به تفکیک ماه‌های هجری خورشیدی
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto pb-2">
            <div className="min-w-[520px] grid grid-cols-9 gap-3 items-end h-52 pt-6 px-2 border-b border-border">
              {MONTHLY_PNL_HISTORY.map((item, idx) => {
                const isLast = idx === MONTHLY_PNL_HISTORY.length - 1;
                const extraSim = isLast && state.variablePriceSimulationActive ? Math.max(0, unrealizedPnl * 0.25) : 0;
                const val = item.yieldUsd + extraSim;
                const heightPct = Math.max(10, Math.min(100, Math.round((val / maxChartVal) * 100)));
                return (
                  <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                    <UsdValue amount={val} className="text-[11px] font-semibold text-muted-foreground" />
                    <div
                      className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-teal-700 to-teal-500 transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium text-foreground pb-1">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Per-Project Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">جزئیات سود و زیان به تفکیک هر پروژه</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {state.holdings.map((h) => {
            const project = projects.find((p) => p.id === h.projectId);
            if (!project) return null;
            const currentPrice = getEffectiveSharePrice(project.id);
            const cost = h.tokensOwned * h.avgPurchasePriceUsd;
            const val = h.tokensOwned * currentPrice;
            const priceDiff = val - cost;
            const net = priceDiff + h.realizedYieldUsd;
            const roi = cost > 0 ? (net / cost) * 100 : 0;

            return (
              <div
                key={h.projectId}
                className="rounded-xl border border-border/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-secondary/20"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{project.title}</span>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      <bdi dir="ltr">{project.tokenSymbol}</bdi>
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatPersianNumber(h.tokensOwned)} سهم • بهای تمام‌شده:{" "}
                    <UsdValue amount={cost} /> • قیمت فعلی:{" "}
                    <UsdValue amount={currentPrice} className="font-semibold text-primary" />
                  </p>
                </div>

                <Separator className="sm:hidden" />

                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
                  <div>
                    <span className="text-muted-foreground block">سود نقدی</span>
                    <UsdValue amount={h.realizedYieldUsd} showSign className="font-bold text-emerald-700" />
                  </div>
                  <div>
                    <span className="text-muted-foreground block">تغییر ارزش</span>
                    <UsdValue
                      amount={priceDiff}
                      showSign
                      className={`font-bold ${
                        priceDiff >= 0 ? "text-emerald-700" : "text-destructive"
                      }`}
                    />
                  </div>
                  <div className="text-end">
                    <span className="text-muted-foreground block">برآیند کل</span>
                    <UsdValue
                      amount={net}
                      showSign
                      className={`font-extrabold text-sm ${
                        net >= 0 ? "text-emerald-700" : "text-destructive"
                      }`}
                    />{" "}
                    <span className="text-[11px] text-muted-foreground">
                      ({formatPercent(roi, true)})
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
