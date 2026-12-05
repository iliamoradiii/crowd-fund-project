import * as React from "react";
import { Check, Copy, RotateCcw, ShieldCheck, User, Wallet } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { usePlatform } from "@/context/PlatformContext";

export function ProfileSection() {
  const { state, resetDemoData } = usePlatform();
  const [copiedWallet, setCopiedWallet] = React.useState(false);

  const handleCopyWallet = () => {
    navigator.clipboard?.writeText(state.profile.walletAddress);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 1800);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-foreground">پروفایل و احراز هویت</h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          اطلاعات هویتی سرمایه‌گذار و نشانی کیف پول بلاک‌چین متصل به توکن‌ها
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="text-lg">سک</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">{state.profile.fullName}</CardTitle>
              <Badge variant="success" className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {state.profile.kycLevel}
              </Badge>
            </div>
            <CardDescription>عضویت از تاریخ {state.profile.joinedJalali}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <Separator />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground block">ایمیل تاییدشده</span>
              <bdi dir="ltr" className="font-mono text-sm font-medium block text-right">
                {state.profile.email}
              </bdi>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground block">شماره همراه</span>
              <bdi dir="ltr" className="font-mono text-sm font-medium block text-right">
                {state.profile.phone}
              </bdi>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground block">کد ملی ثبت‌شده</span>
              <span className="font-mono font-medium">{state.profile.nationalIdMasked}</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground block">نوع حساب</span>
              <span className="font-medium inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                سرمایه‌گذار حقیقی
              </span>
            </div>
          </div>

          <Separator />

          <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold inline-flex items-center gap-1.5">
                <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
                آدرس ولت توکن‌های RWA (Polygon / Base)
              </span>
              <Badge variant="outline">Custodial + Web3</Badge>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-background border border-border px-3 py-2">
              <bdi dir="ltr" className="font-mono text-xs truncate">
                {state.profile.walletAddress}
              </bdi>
              <button
                type="button"
                onClick={handleCopyWallet}
                className="shrink-0 text-primary p-1"
                aria-label="کپی آدرس کیف پول"
              >
                {copiedWallet ? (
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/40">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-amber-950">بازنشانی داده‌های آزمایشی</p>
            <p className="text-xs text-amber-900/80">
              تمام تغییرات خرید توکن، شارژ کیف پول و تیکت‌ها در حافظه مرورگر شما ذخیره شده‌اند.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={resetDemoData} className="bg-background shrink-0">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>بازگشت به حالت اولیه</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
