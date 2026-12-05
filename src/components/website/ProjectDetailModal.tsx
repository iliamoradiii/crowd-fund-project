import * as React from "react";
import {
  Building,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Layers,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ProjectArtwork } from "@/components/shared/ProjectArtwork";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { formatPercent, formatPersianNumber, shortenHash } from "@/lib/formatters";
import type { RealEstateProject } from "@/types/platform";

interface ProjectDetailModalProps {
  project: RealEstateProject | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenChargeWallet: () => void;
  onGoToHoldings: () => void;
}

export function ProjectDetailModal({
  project,
  open,
  onOpenChange,
  onOpenChargeWallet,
  onGoToHoldings,
}: ProjectDetailModalProps) {
  const { state, buyTokens } = usePlatform();
  const [tokenCountInput, setTokenCountInput] = React.useState("100");
  const [copiedContract, setCopiedContract] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = React.useState(false);

  React.useEffect(() => {
    if (project) {
      setTokenCountInput(String(Math.max(project.minInvestmentUsd, 100)));
      setErrorMsg(null);
      setPurchaseSuccess(false);
    }
  }, [project]);

  if (!project) return null;

  const fundingPercent = Math.min(
    100,
    Math.round((project.raisedCapitalUsd / project.targetCapitalUsd) * 100)
  );
  const availableTokens = Math.max(0, project.totalTokens - project.soldTokens);
  const parsedCount = Math.max(0, Math.floor(Number(tokenCountInput) || 0));
  const totalCostUsd = parsedCount * project.currentSharePriceUsd;
  const userHolding = state.holdings.find((h) => h.projectId === project.id);

  const handleCopyContract = () => {
    navigator.clipboard?.writeText(project.contractAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 1800);
  };

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = buyTokens(project.id, parsedCount);
    if (!res.ok) {
      setErrorMsg(res.error ?? "خطا در ثبت سفارش");
      return;
    }
    setPurchaseSuccess(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Details Column */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            <DialogHeader className="pe-6">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Badge variant="secondary">{project.categoryLabel}</Badge>
                <Badge
                  variant={
                    project.status === "completed"
                      ? "success"
                      : project.status === "constructing"
                        ? "info"
                        : "warning"
                  }
                >
                  {project.statusLabel}
                </Badge>
                <Badge variant="outline" className="font-mono">
                  <bdi dir="ltr">{project.tokenSymbol}</bdi>
                </Badge>
              </div>
              <DialogTitle className="text-xl">{project.title}</DialogTitle>
              <DialogDescription>{project.subtitle}</DialogDescription>
            </DialogHeader>

            <div className="rounded-xl overflow-hidden border border-border">
              <ProjectArtwork variant={project.artworkVariant} />
            </div>

            {/* Key Project Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-secondary/60 p-3 border border-border/50">
                <span className="text-[11px] text-muted-foreground block">موقعیت</span>
                <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1 mt-1">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                  {project.city}
                </span>
              </div>
              <div className="rounded-xl bg-secondary/60 p-3 border border-border/50">
                <span className="text-[11px] text-muted-foreground block">زیربنای کل</span>
                <span className="text-xs font-semibold text-foreground mt-1 block tabular-nums">
                  {formatPersianNumber(project.areaSqm)} مترمربع
                </span>
              </div>
              <div className="rounded-xl bg-secondary/60 p-3 border border-border/50">
                <span className="text-[11px] text-muted-foreground block">بازده سالانه برآوردی</span>
                <span className="text-xs font-bold text-emerald-700 mt-1 block tabular-nums">
                  {formatPercent(project.expectedAnnualYieldPercent)}
                </span>
              </div>
              <div className="rounded-xl bg-secondary/60 p-3 border border-border/50">
                <span className="text-[11px] text-muted-foreground block">پیشرفت ساخت</span>
                <span className="text-xs font-bold text-primary mt-1 block tabular-nums">
                  {formatPercent(project.constructionProgress)}
                </span>
              </div>
            </div>

            <Tabs defaultValue="specs">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="specs">مشخصات و توکن</TabsTrigger>
                <TabsTrigger value="milestones">نقشه راه و قیمت متغیر</TabsTrigger>
                <TabsTrigger value="highlights">تضامین و مزایا</TabsTrigger>
              </TabsList>

              <TabsContent value="specs" className="space-y-4">
                <div className="rounded-xl border border-border p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">شرکت مجری پروژه:</span>
                    <span className="font-medium text-foreground">{project.developer}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">نشانی دقیق:</span>
                    <span className="font-medium text-foreground">{project.location}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">تعداد طبقات / واحد:</span>
                    <span className="font-medium tabular-nums">
                      {formatPersianNumber(project.floors)} طبقه • {formatPersianNumber(project.unitsCount)} واحد
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">تحویل برآوردی:</span>
                    <span className="font-medium font-mono tabular-nums">{project.estimatedCompletionJalali}</span>
                  </div>
                </div>

                {/* On-chain RWA Token Card */}
                <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-teal-950 inline-flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
                      ساختار توکنایزیشن پروژه
                    </span>
                    <Badge variant="info">{project.tokenStandard}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-muted-foreground block">شبکه بلاک‌چین:</span>
                      <bdi dir="ltr" className="font-mono font-semibold text-foreground">
                        {project.blockchainNetwork}
                      </bdi>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">عرضه کل توکن:</span>
                      <span className="font-semibold tabular-nums">
                        {formatPersianNumber(project.totalTokens)} سهم
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-teal-200/70">
                    <span className="text-xs text-muted-foreground">آدرس قرارداد هوشمند:</span>
                    <button
                      type="button"
                      onClick={handleCopyContract}
                      className="inline-flex items-center gap-1.5 rounded-md bg-background px-2.5 py-1 text-xs font-mono border border-border hover:bg-secondary transition-colors"
                    >
                      <bdi dir="ltr">{shortenHash(project.contractAddress, 8, 6)}</bdi>
                      {copiedContract ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="milestones" className="space-y-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 leading-relaxed">
                  <strong>مدل قیمت‌گذاری متغیر (NAV):</strong> {project.pricingNote}
                </div>
                <div className="space-y-2.5">
                  {project.milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-border p-3.5 flex items-start justify-between gap-3 bg-card"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            m.completed
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {m.completed ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            formatPersianNumber(idx + 1)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">{m.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                            {m.description}
                          </p>
                          <span className="inline-block mt-1 text-[11px] font-mono text-muted-foreground">
                            زمان‌بندی: {m.dateJalali}
                          </span>
                        </div>
                      </div>
                      <div className="text-end shrink-0">
                        <span className="text-[11px] text-muted-foreground block">برآورد قیمت سهم</span>
                        <UsdValue
                          amount={m.estimatedTokenPriceUsd}
                          className="text-sm font-bold text-primary"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="highlights" className="space-y-2.5">
                {project.highlights.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/30 p-3 text-sm"
                  >
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-1" aria-hidden="true" />
                    <span className="leading-relaxed">{item}</span>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </div>

          {/* Checkout / Buy Share Panel */}
          <div className="lg:col-span-5 bg-secondary/40 border-t lg:border-t-0 lg:border-s border-border p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-5">
              {/* Price Banner */}
              <div className="rounded-xl border border-primary/25 bg-background p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">قیمت فعلی هر سهم (توکن)</span>
                  <Badge variant="warning" className="text-[11px]">
                    متغیر • فعلاً ثابت
                  </Badge>
                </div>
                <div className="flex items-baseline justify-between">
                  <UsdValue amount={project.currentSharePriceUsd} className="text-2xl font-extrabold text-primary" />
                  <span className="text-xs text-muted-foreground">معادل ۱.۰۰ دلار آمریکا</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  در فاز جذب اولیه همه توکن‌ها با نرخ ثابت $1.00 عرضه می‌شوند و در مراحل بعدی بر مبنای NAV تغییر خواهند کرد.
                </p>
              </div>

              {/* Funding Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">سرمایه جذب‌شده</span>
                  <span className="font-bold text-foreground tabular-nums">
                    {formatPercent(fundingPercent)}
                  </span>
                </div>
                <Progress value={fundingPercent} />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    جذب‌شده: <UsdValue amount={project.raisedCapitalUsd} className="font-semibold text-foreground" />
                  </span>
                  <span>
                    هدف: <UsdValue amount={project.targetCapitalUsd} className="font-semibold text-foreground" />
                  </span>
                </div>
                <div className="text-xs text-muted-foreground pt-1">
                  ظرفیت باقی‌مانده:{" "}
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatPersianNumber(availableTokens)} توکن
                  </span>
                </div>
              </div>

              <Separator />

              {userHolding && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 flex items-center justify-between text-xs">
                  <span className="text-emerald-900 font-medium inline-flex items-center gap-1.5">
                    <Coins className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    دارایی فعلی شما در این پروژه:
                  </span>
                  <span className="font-bold text-emerald-800 tabular-nums">
                    {formatPersianNumber(userHolding.tokensOwned)} توکن
                  </span>
                </div>
              )}

              {project.status === "completed" || availableTokens === 0 ? (
                <div className="rounded-xl border border-border bg-background p-4 text-center space-y-2">
                  <Building className="h-8 w-8 mx-auto text-primary" aria-hidden="true" />
                  <p className="text-sm font-semibold">ظرفیت عرضه اولیه تکمیل شده است</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    تمام ۲٬۰۰۰٬۰۰۰ توکن این پروژه به سرمایه‌گذاران واگذار شده است. معاملات ثانویه در پنل کاربری فعال می‌شود.
                  </p>
                </div>
              ) : (
                <form onSubmit={handlePurchase} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="buy-token-count">تعداد سهم (توکن) برای خرید</Label>
                      <span className="text-xs text-muted-foreground">
                        حداقل: <UsdValue amount={project.minInvestmentUsd} />
                      </span>
                    </div>
                    <Input
                      id="buy-token-count"
                      type="number"
                      min={project.minInvestmentUsd}
                      max={availableTokens}
                      value={tokenCountInput}
                      onChange={(e) => {
                        setTokenCountInput(e.target.value);
                        setErrorMsg(null);
                        setPurchaseSuccess(false);
                      }}
                      dir="ltr"
                      className="text-left font-mono text-base font-bold bg-background"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[25, 100, 250, 500, 1000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setTokenCountInput(String(preset));
                            setErrorMsg(null);
                            setPurchaseSuccess(false);
                          }}
                          className="rounded-md border border-border bg-background px-2.5 py-1 text-xs font-mono hover:bg-secondary transition-colors"
                        >
                          <bdi dir="ltr">${preset}</bdi>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary box */}
                  <div className="rounded-xl bg-background border border-border p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">مبلغ قابل پرداخت:</span>
                      <UsdValue amount={totalCostUsd} className="text-base font-bold text-foreground" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">سود برآوردی سالانه:</span>
                      <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <UsdValue
                          amount={(totalCostUsd * project.expectedAnnualYieldPercent) / 100}
                          showSign
                        />
                      </span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground inline-flex items-center gap-1">
                        <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                        موجودی کیف پول شما:
                      </span>
                      <UsdValue
                        amount={state.walletBalanceUsd}
                        className={
                          totalCostUsd > state.walletBalanceUsd
                            ? "font-bold text-destructive"
                            : "font-bold text-primary"
                        }
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-2"
                    >
                      <p>{errorMsg}</p>
                      {totalCostUsd > state.walletBalanceUsd && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={onOpenChargeWallet}
                          className="w-full bg-white"
                        >
                          شارژ فوری کیف پول
                        </Button>
                      )}
                    </div>
                  )}

                  {purchaseSuccess ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3 text-center">
                      <CheckCircle2 className="h-7 w-7 text-emerald-600 mx-auto" aria-hidden="true" />
                      <div className="text-xs text-emerald-900 font-semibold">
                        توکن‌ها با موفقیت ضرب و به سبد شما منتقل شدند!
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          onOpenChange(false);
                          onGoToHoldings();
                        }}
                      >
                        مشاهده سهام و توکن‌ها در پنل کاربری
                      </Button>
                    </div>
                  ) : (
                    <Button type="submit" size="lg" className="w-full">
                      <Coins className="h-4 w-4" aria-hidden="true" />
                      <span>خرید و ثبت مالکیت توکن</span>
                    </Button>
                  )}
                </form>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              تمامی تراکنش‌ها در نسخه فاز یک فرانت‌اند به صورت آنی شبیه‌سازی و در مرورگر ذخیره می‌شوند.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
