import * as React from "react";
import {
  ArrowLeft,
  Building2,
  Coins,
  FileCheck2,
  Layers,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProjectArtwork } from "@/components/shared/ProjectArtwork";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { formatPercent, formatPersianNumber } from "@/lib/formatters";
import type { ProjectCategory, ProjectStatus, RealEstateProject } from "@/types/platform";

interface MainWebsiteProps {
  onSelectProject: (project: RealEstateProject) => void;
  onGoToDashboard: () => void;
  onOpenChargeWallet: () => void;
}

export function MainWebsite({
  onSelectProject,
  onGoToDashboard,
  onOpenChargeWallet,
}: MainWebsiteProps) {
  const { projects } = usePlatform();
  const [categoryFilter, setCategoryFilter] = React.useState<"all" | ProjectCategory>("all");
  const [statusFilter, setStatusFilter] = React.useState<"all" | ProjectStatus>("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const totalRaised = projects.reduce((sum, p) => sum + p.raisedCapitalUsd, 0);
  const totalInvestors = projects.reduce((sum, p) => sum + p.investorsCount, 0);

  const filteredProjects = React.useMemo(() => {
    return projects.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.tokenSymbol.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [projects, categoryFilter, statusFilter, searchQuery]);

  const scrollToProjects = () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section
        id="hero"
        className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-teal-50/60 via-background to-background py-12 sm:py-16 lg:py-20"
      >
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-medium text-teal-900">
              <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>تامین مالی جمعی پروژه‌های ساختمانی و مراکز تجاری بر پایه توکنایزیشن (RWA)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-foreground leading-[1.35]">
              مالکیت کسری در ساخت{" "}
              <span className="text-primary">برج‌ها و مراکز تجاری</span>
              {" "}با شروع از ۱ دلار
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-[64ch] leading-relaxed">
              در پروژه‌های ساختمانی و مجتمع‌های تجاری منتخب مشارکت کنید و سهم خود را به صورت
              توکن رسمی <bdi dir="ltr" className="font-mono font-semibold text-foreground">ERC-3643</bdi> دریافت نمایید.
              قیمت هر سهم متناسب با پیشرفت ساخت و ارزش خالص دارایی متغیر است، اما در{" "}
              <strong className="text-foreground">فاز عرضه اولیه فعلی هر سهم ثابت $1.00</strong> عرضه می‌شود.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" onClick={scrollToProjects}>
                <span>مشاهده پروژه‌های فعال</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="outline" onClick={onGoToDashboard}>
                <span>ورود به پنل سرمایه‌گذار</span>
              </Button>
              <Button size="lg" variant="ghost" onClick={onOpenChargeWallet}>
                <span>شارژ سریع کیف پول</span>
              </Button>
            </div>

            {/* Platform Trust Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border/70">
              <div>
                <span className="text-xs text-muted-foreground block">سرمایه جذب‌شده کل</span>
                <UsdValue amount={totalRaised} className="text-lg sm:text-xl font-extrabold text-foreground" />
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">قیمت پایه فعلی هر سهم</span>
                <div className="flex items-center gap-1.5">
                  <UsdValue amount={1} className="text-lg sm:text-xl font-extrabold text-primary" />
                  <span className="text-[11px] text-amber-700 font-medium">(ثابت فعلی)</span>
                </div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">تعداد سرمایه‌گذاران</span>
                <span className="text-lg sm:text-xl font-extrabold text-foreground tabular-nums">
                  {formatPersianNumber(totalInvestors)}+ نفر
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block">پروژه‌های فعال</span>
                <span className="text-lg sm:text-xl font-extrabold text-foreground tabular-nums">
                  {formatPersianNumber(projects.length)} پروژه
                </span>
              </div>
            </div>
          </div>

          {/* Hero Tokenization Visual Card */}
          <div className="lg:col-span-5">
            <Card className="border-border shadow-lg overflow-hidden bg-card">
              <CardHeader className="bg-gradient-to-l from-teal-50/80 to-amber-50/40 border-b border-border/70 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success">توکنایزیشن دارایی واقعی (RWA)</Badge>
                  <span className="text-xs font-mono text-muted-foreground">
                    <bdi dir="ltr">1 Share = 1 Token</bdi>
                  </span>
                </div>
                <CardTitle className="text-lg pt-2">
                  چگونه قیمت‌گذاری سهم در بنیادتوکن کار می‌کند؟
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-xs text-teal-800 block">قیمت فعلی هر سهم (فاز جذب اولیه)</span>
                    <span className="text-sm font-bold text-teal-950">ثابت در سراسر پروژه‌های فعال</span>
                  </div>
                  <div className="text-end">
                    <UsdValue amount={1} className="text-2xl font-black text-primary" />
                    <span className="block text-[11px] text-teal-700">تضمین برابری ورود</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>مسیر قیمت متغیر بر اساس پیشرفت ساخت (نمونه)</span>
                    <span className="text-primary font-semibold">NAV پویا</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-primary/40 bg-primary/5 p-2.5">
                      <span className="text-[11px] text-primary font-semibold block">فاز ۱ (اکنون)</span>
                      <UsdValue amount={1.0} className="text-sm font-bold text-foreground mt-0.5" />
                      <span className="block text-[10px] text-muted-foreground">ثابت اولیه</span>
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/40 p-2.5">
                      <span className="text-[11px] text-muted-foreground block">فاز ۲ (اسکلت)</span>
                      <UsdValue amount={1.12} className="text-sm font-bold text-foreground mt-0.5" />
                      <span className="block text-[10px] text-emerald-700">+۱۲٪ برآوردی</span>
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/40 p-2.5">
                      <span className="text-[11px] text-muted-foreground block">فاز ۳ (بهره‌برداری)</span>
                      <UsdValue amount={1.42} className="text-sm font-bold text-foreground mt-0.5" />
                      <span className="block text-[10px] text-emerald-700">+۴۲٪ برآوردی</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-secondary/50 p-3.5 text-xs text-muted-foreground space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-2 text-foreground font-semibold">
                    <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>سود دوگانه سرمایه‌گذار:</span>
                  </div>
                  <p>
                    ۱) سود نقدی اجاره یا پیش‌فروش واحدهای تجاری و مسکونی
                    <br />
                    ۲) افزایش ارزش ذاتی توکن هنگام فعال‌سازی قیمت‌گذاری متغیر
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-14 sm:py-16">
        <div className="container space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <Badge variant="outline">فرصت‌های سرمایه‌گذاری ملکی</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                پروژه‌های ساخت و ساز و مراکز تجاری
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-[60ch]">
                هر پروژه دارای توکن اختصاصی، گزارش پیشرفت فیزیکی و قیمت فعلی ثابت $1.00 به ازای هر سهم است.
              </p>
            </div>
            <Button variant="outline" onClick={onGoToDashboard} className="self-start md:self-auto">
              مدیریت سبد توکن‌های من
            </Button>
          </div>

          {/* Filter Toolbar */}
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: "همه پروژه‌ها" },
                    { id: "commercial", label: "مراکز تجاری" },
                    { id: "residential", label: "ساختمان مسکونی" },
                    { id: "mixed", label: "اداری و تجاری" },
                    { id: "office", label: "پزشکی و تخصصی" },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      categoryFilter === cat.id
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Search & Status Select */}
              <div className="flex flex-col sm:flex-row gap-2.5 lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="absolute start-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجوی پروژه، شهر یا نماد..."
                    className="ps-9"
                    aria-label="جستجوی پروژه"
                  />
                </div>
                <Select
                  value={statusFilter}
                  onValueChange={(v) => setStatusFilter(v as "all" | ProjectStatus)}
                >
                  <SelectTrigger className="sm:w-48" aria-label="فیلتر وضعیت پروژه">
                    <SelectValue placeholder="وضعیت پروژه" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه وضعیت‌ها</SelectItem>
                    <SelectItem value="fundraising">در حال جذب سرمایه</SelectItem>
                    <SelectItem value="constructing">در حال ساخت</SelectItem>
                    <SelectItem value="completed">تکمیل‌شده</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <Building2 className="h-10 w-10 text-muted-foreground mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-semibold">پروژه‌ای با این فیلتر یافت نشد</h3>
              <p className="text-sm text-muted-foreground">
                فیلترهای جستجو را تغییر دهید یا تمام پروژه‌ها را مشاهده کنید.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setCategoryFilter("all");
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
              >
                پاک کردن فیلترها
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProjects.map((project) => {
                const fundingPercent = Math.min(
                  100,
                  Math.round((project.raisedCapitalUsd / project.targetCapitalUsd) * 100)
                );
                return (
                  <Card
                    key={project.id}
                    className="group flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md"
                  >
                    <div className="relative">
                      <ProjectArtwork variant={project.artworkVariant} />
                      <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
                        <Badge
                          variant={
                            project.status === "completed"
                              ? "success"
                              : project.status === "constructing"
                                ? "info"
                                : "warning"
                          }
                          className="shadow-xs"
                        >
                          {project.statusLabel}
                        </Badge>
                        <Badge variant="secondary" className="bg-background/90 backdrop-blur-xs">
                          {project.categoryLabel}
                        </Badge>
                      </div>
                      <div className="absolute top-3 end-3">
                        <Badge variant="outline" className="bg-background/95 font-mono text-[11px]">
                          <bdi dir="ltr">{project.tokenSymbol}</bdi>
                        </Badge>
                      </div>
                    </div>

                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {project.city} — {project.location}
                        </span>
                      </div>
                      <CardTitle className="text-lg line-clamp-1">{project.title}</CardTitle>
                      <CardDescription className="line-clamp-2 min-h-[2.6rem]">
                        {project.subtitle}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 space-y-4">
                      {/* Share Price Highlight */}
                      <div className="rounded-xl bg-secondary/60 border border-border/60 px-3.5 py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-muted-foreground block">
                            قیمت فعلی هر سهم (متغیر آتی)
                          </span>
                          <span className="text-xs font-medium text-amber-800">
                            فاز فعلی ثابت
                          </span>
                        </div>
                        <UsdValue
                          amount={project.currentSharePriceUsd}
                          className="text-lg font-extrabold text-primary"
                        />
                      </div>

                      {/* Funding Bar */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">پیشرفت جذب سرمایه</span>
                          <span className="font-bold text-foreground tabular-nums">
                            {formatPercent(fundingPercent)}
                          </span>
                        </div>
                        <Progress value={fundingPercent} />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>
                            جذب‌شده:{" "}
                            <UsdValue amount={project.raisedCapitalUsd} className="font-semibold text-foreground" />
                          </span>
                          <span>
                            سقف:{" "}
                            <UsdValue amount={project.targetCapitalUsd} className="font-semibold text-foreground" />
                          </span>
                        </div>
                      </div>

                      {/* Mini KPIs */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60 text-center">
                        <div>
                          <span className="text-[11px] text-muted-foreground block">بازده سالانه</span>
                          <span className="text-xs font-bold text-emerald-700 tabular-nums">
                            {formatPercent(project.expectedAnnualYieldPercent)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground block">پیشرفت ساخت</span>
                          <span className="text-xs font-bold text-foreground tabular-nums">
                            {formatPercent(project.constructionProgress)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted-foreground block">سرمایه‌گذار</span>
                          <span className="text-xs font-bold text-foreground inline-flex items-center justify-center gap-1 tabular-nums">
                            <Users className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                            {formatPersianNumber(project.investorsCount)}
                          </span>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-0">
                      <Button
                        className="w-full"
                        onClick={() => onSelectProject(project)}
                      >
                        <Coins className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {project.status === "completed"
                            ? "مشاهده جزئیات و گزارش پروژه"
                            : "بررسی و خرید توکن ($1.00)"}
                        </span>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Tokenization Education Section */}
      <section
        id="tokenization"
        className="border-y border-border/70 bg-secondary/40 py-14 sm:py-16"
      >
        <div className="container space-y-8">
          <div className="max-w-2xl space-y-2">
            <Badge variant="info">معماری توکنایزیشن و مالکیت کسری</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              چرا توکنایزیشن املاک تجاری و ساختمانی؟
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              به جای نیاز به سرمایه‌های کلان برای خرید یک واحد تجاری یا مسکونی، دارایی پروژه به
              سهام دیجیتال قابل رهگیری تقسیم می‌شود تا هر سرمایه‌گذار بر اساس توان خود مشارکت کند.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: FileCheck2,
                title: "۱. ثبت حقوقی SPV و ضرب توکن",
                desc: "برای هر پروژه یک نهاد حقوقی مستقل (SPV) تعریف شده و متناسب با ارزش کل پروژه توکن با استاندارد ERC-3643 صادر می‌شود.",
              },
              {
                icon: Coins,
                title: "۲. ورود آسان با قیمت فعلی $1.00",
                desc: "در فاز جذب اولیه، قیمت هر سهم روی ۱ دلار ثابت شده است تا همه سرمایه‌گذاران با حداقل سرمایه از ۱۰ تا ۲۵ دلار وارد شوند.",
              },
              {
                icon: TrendingUp,
                title: "۳. قیمت متغیر همگام با ساخت",
                desc: "با تکمیل اسکلت، نما و بهره‌برداری، قیمت سهم به صورت متغیر و شفاف بر اساس ارزیابی کارشناسی NAV به‌روزرسانی می‌شود.",
              },
              {
                icon: Layers,
                title: "۴. رصد سود و زیان و نقدشوندگی",
                desc: "در پنل کاربری، تعداد توکن‌ها، سود نقدی اجاره، تغییرات ارزش سهم و تاریخچه کیف پول به صورت لحظه‌ای نمایش داده می‌شود.",
              },
            ].map((item, idx) => (
              <Card key={idx} className="bg-background">
                <CardHeader className="pb-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary mb-2">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-14 sm:py-16">
        <div className="container max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="outline">شفافیت سرمایه‌گذاری</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              سوالات متداول درباره کرادفاندینگ و توکن‌ها
            </h2>
          </div>

          <Card className="px-5 sm:px-6">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="q1">
                <AccordionTrigger>
                  چرا قیمت هر سهم متغیر است اما الان ثابت ۱ دلار نمایش داده می‌شود؟
                </AccordionTrigger>
                <AccordionContent>
                  در پلتفرم بنیادتوکن، مدل قیمت‌گذاری ذاتی سهام به صورت متغیر و وابسته به ارزش خالص دارایی (NAV) و پیشرفت ساخت طراحی شده است. اما برای شفافیت و برابری سرمایه‌گذاران در مرحله عرضه اولیه (Seed/Crowdfunding)، نرخ هر سهم به صورت موقت روی <bdi dir="ltr" className="font-mono">$1.00</bdi> ثابت نگه داشته می‌شود و پس از تکمیل فاز جذب یا ورود به بازار ثانویه، قیمت متغیر فعال می‌گردد.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="q2">
                <AccordionTrigger>
                  سود و زیان سرمایه‌گذاری در پنل کاربری چگونه محاسبه می‌شود؟
                </AccordionTrigger>
                <AccordionContent>
                  سود و زیان شامل دو بخش است: ۱) سود نقدی حاصل از اجاره واحدهای تجاری یا تسویه فازهای پیش‌فروش که مستقیماً به کیف پول دلاری شما واریز می‌شود، و ۲) سود یا زیان ناشی از تغییر قیمت هر سهم در فاز قیمت‌گذاری متغیر. در بخش «سود و زیان» پنل کاربر، می‌توانید حتی سناریوهای قیمت متغیر آتی را شبیه‌سازی کنید.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="q3">
                <AccordionTrigger>
                  چگونه می‌توانم کیف پول خود را شارژ کنم؟
                </AccordionTrigger>
                <AccordionContent>
                  از طریق دکمه «کیف پول» در نوار بالا یا داخل پنل کاربری می‌توانید با درگاه بانکی ریالی (تبدیل خودکار تومان به اعتبار دلاری)، واریز تتر (USDT) روی شبکه TRC20، یا کد شارژ آزمایشی <bdi dir="ltr" className="font-mono">BONYAD100</bdi> حساب خود را فوراً شارژ کنید.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="q4" className="border-b-0">
                <AccordionTrigger>
                  اگر درباره پروژه یا تراکنش سوالی داشتم چگونه پیگیری کنم؟
                </AccordionTrigger>
                <AccordionContent>
                  در پنل کاربری بخش «پشتیبانی و تیکت‌ها»، می‌توانید تیکت جدید با انتخاب دسته‌بندی و پروژه مرتبط ثبت کنید و پاسخ کارشناسان را در همان صفحه دنبال نمایید.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-secondary/50 py-8">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="font-semibold text-foreground">بنیادتوکن</span>
            <span>— پلتفرم کرادفاندینگ و توکنایزیشن ساختمانی (نسخه فرانت‌اند تعاملی)</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoToDashboard}
              className="hover:text-primary font-medium transition-colors"
            >
              ورود به پنل کاربری
            </button>
            <button
              type="button"
              onClick={onOpenChargeWallet}
              className="hover:text-primary font-medium transition-colors"
            >
              شارژ کیف پول
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
