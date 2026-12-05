import * as React from "react";
import { Check, Copy, CreditCard, Coins, Gift, Wallet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { USD_TO_TOMAN_RATE } from "@/data/mockData";
import { formatToman } from "@/lib/formatters";

interface ChargeWalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DEPOSIT_ADDRESS_TRC20 = "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE";

export function ChargeWalletModal({ open, onOpenChange }: ChargeWalletModalProps) {
  const { state, depositWallet } = usePlatform();
  const [tab, setTab] = React.useState("rial");
  const [usdAmount, setUsdAmount] = React.useState("250");
  const [usdtAmount, setUsdtAmount] = React.useState("500");
  const [giftCode, setGiftCode] = React.useState("BONYAD100");
  const [copiedAddr, setCopiedAddr] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const parsedRialUsd = Number(usdAmount) || 0;
  const tomanEquivalent = parsedRialUsd * USD_TO_TOMAN_RATE;

  const handleCopyAddress = () => {
    navigator.clipboard?.writeText(DEPOSIT_ADDRESS_TRC20);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 1800);
  };

  const handleRialDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (parsedRialUsd < 10) {
      setError("حداقل مبلغ شارژ از درگاه بانکی ۱۰ دلار است.");
      return;
    }
    depositWallet(parsedRialUsd, "درگاه بانکی شتاب (تبدیل ریالی به دلار)");
    onOpenChange(false);
  };

  const handleUsdtDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const val = Number(usdtAmount) || 0;
    if (val < 10) {
      setError("حداقل واریز تتر ۱۰ دلار است.");
      return;
    }
    depositWallet(val, "واریز تتر (USDT - TRC20)");
    onOpenChange(false);
  };

  const handleGiftRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (giftCode.trim().toUpperCase() === "BONYAD100") {
      depositWallet(100, "کد هدیه تستی BONYAD100", "GIFT-BONYAD100");
      onOpenChange(false);
      return;
    }
    setError("کد هدیه نامعتبر است. برای تست از کد BONYAD100 استفاده کنید.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>شارژ کیف پول دلاری</span>
          </DialogTitle>
          <DialogDescription>
            موجودی فعلی شما:{" "}
            <UsdValue amount={state.walletBalanceUsd} className="font-bold text-primary" />
            {" "}— اعتبار شارژشده بلافاصله برای خرید توکن پروژه‌ها ($1.00 هر سهم) در دسترس است.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => { setTab(v); setError(null); }}>
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="rial" className="text-xs sm:text-sm">
              <CreditCard className="h-4 w-4 hidden sm:inline" aria-hidden="true" />
              درگاه ریالی
            </TabsTrigger>
            <TabsTrigger value="usdt" className="text-xs sm:text-sm">
              <Coins className="h-4 w-4 hidden sm:inline" aria-hidden="true" />
              واریز تتر
            </TabsTrigger>
            <TabsTrigger value="gift" className="text-xs sm:text-sm">
              <Gift className="h-4 w-4 hidden sm:inline" aria-hidden="true" />
              کد شارژ
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rial">
            <form onSubmit={handleRialDeposit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rial-usd-input">مبلغ شارژ به دلار ($)</Label>
                <Input
                  id="rial-usd-input"
                  type="number"
                  min={10}
                  step="1"
                  dir="ltr"
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  className="text-left font-mono text-base font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[50, 100, 250, 500, 1000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setUsdAmount(String(val))}
                      className="rounded-md border border-border bg-secondary/50 px-2.5 py-1 text-xs font-mono hover:bg-secondary"
                    >
                      <bdi dir="ltr">${val}</bdi>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-secondary/60 border border-border p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">نرخ مرجع تبدیل درگاه:</span>
                  <span className="font-medium tabular-nums">
                    {formatToman(USD_TO_TOMAN_RATE)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/60">
                  <span className="text-muted-foreground">مبلغ قابل پرداخت ریالی:</span>
                  <span className="font-bold text-sm text-foreground tabular-nums">
                    {formatToman(tomanEquivalent)}
                  </span>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs text-destructive font-medium">
                  {error}
                </p>
              )}

              <DialogFooter>
                <Button type="submit" className="w-full" size="lg">
                  پرداخت شتابی و شارژ آنی کیف پول
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="usdt">
            <form onSubmit={handleUsdtDeposit} className="space-y-4">
              <div className="rounded-xl border border-border bg-secondary/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">آدرس واریز USDT</span>
                  <Badge variant="info">TRC20</Badge>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-background border border-border px-3 py-2">
                  <bdi dir="ltr" className="font-mono text-xs truncate">
                    {DEPOSIT_ADDRESS_TRC20}
                  </bdi>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="shrink-0 text-primary hover:opacity-80 p-1"
                    aria-label="کپی آدرس ولت"
                  >
                    {copiedAddr ? (
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="usdt-amount">مبلغ واریز‌شده (USDT)</Label>
                <Input
                  id="usdt-amount"
                  type="number"
                  min={10}
                  dir="ltr"
                  value={usdtAmount}
                  onChange={(e) => setUsdtAmount(e.target.value)}
                  className="text-left font-mono text-base font-semibold"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-destructive font-medium">
                  {error}
                </p>
              )}

              <DialogFooter>
                <Button type="submit" className="w-full" size="lg">
                  تایید و ثبت واریز تتر (شبیه‌سازی آنی)
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="gift">
            <form onSubmit={handleGiftRedeem} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="gift-code">کد اعتبار هدیه</Label>
                <Input
                  id="gift-code"
                  type="text"
                  dir="ltr"
                  value={giftCode}
                  onChange={(e) => setGiftCode(e.target.value)}
                  placeholder="BONYAD100"
                  className="text-left font-mono uppercase"
                />
                <p className="text-xs text-muted-foreground">
                  نکته: برای آزمایش سریع می‌توانید از کد <bdi dir="ltr" className="font-mono font-bold text-primary">BONYAD100</bdi> (معادل $100) استفاده کنید.
                </p>
              </div>

              {error && (
                <p role="alert" className="text-xs text-destructive font-medium">
                  {error}
                </p>
              )}

              <DialogFooter>
                <Button type="submit" className="w-full" size="lg">
                  اعمال کد شارژ
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
