import * as React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UsdValue } from "@/components/shared/UsdValue";
import { usePlatform } from "@/context/PlatformContext";
import { USD_TO_TOMAN_RATE } from "@/data/mockData";
import { formatToman } from "@/lib/formatters";
import type { TransactionType } from "@/types/platform";

interface WalletSectionProps {
  onOpenChargeWallet: () => void;
}

const TX_TYPE_LABELS: Record<TransactionType, string> = {
  deposit: "شارژ کیف پول",
  buy_token: "خرید سهم/توکن",
  sell_token: "فروش سهم",
  yield_payout: "واریز سود",
  withdraw: "برداشت وجه",
};

export function WalletSection({ onOpenChargeWallet }: WalletSectionProps) {
  const { state, withdrawWallet } = usePlatform();
  const [typeFilter, setTypeFilter] = React.useState<"all" | TransactionType>("all");
  const [searchTerm, setSearchTerm] = React.useState("");
  const [withdrawOpen, setWithdrawOpen] = React.useState(false);
  const [withdrawAmount, setWithdrawAmount] = React.useState("100");
  const [withdrawDest, setWithdrawDest] = React.useState("حساب بانکی شبا (IR82...)");
  const [withdrawError, setWithdrawError] = React.useState<string | null>(null);

  const filteredTransactions = React.useMemo(() => {
    return state.transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const match =
          tx.title.toLowerCase().includes(q) ||
          tx.txRef.toLowerCase().includes(q) ||
          (tx.tokenSymbol ?? "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [state.transactions, typeFilter, searchTerm]);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);
    const amount = Number(withdrawAmount) || 0;
    const res = withdrawWallet(amount, withdrawDest);
    if (!res.ok) {
      setWithdrawError(res.error ?? "خطا در ثبت برداشت");
      return;
    }
    setWithdrawOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Balance Hero Card */}
      <Card className="border-primary/25 bg-gradient-to-l from-teal-50/70 via-background to-background">
        <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
              موجودی کیف پول دلاری شما
            </span>
            <div className="flex flex-wrap items-baseline gap-3">
              <UsdValue amount={state.walletBalanceUsd} className="text-3xl font-black text-foreground" />
              <span className="text-xs sm:text-sm text-muted-foreground tabular-nums">
                (معادل حدود {formatToman(state.walletBalanceUsd * USD_TO_TOMAN_RATE)})
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              آماده برای خرید فوری سهام/توکن پروژه‌ها با نرخ فعلی ثابت $1.00 یا ثبت درخواست تسویه
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button size="lg" onClick={onOpenChargeWallet}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>شارژ کیف پول</span>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setWithdrawError(null);
                setWithdrawOpen(true);
              }}
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span>برداشت وجه</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Filter & Table */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">تاریخچه تراکنش‌های کیف پول</CardTitle>
              <CardDescription>تمامی واریزها، خرید و فروش توکن‌ها و سودهای دریافتی</CardDescription>
            </div>
            <div className="relative sm:w-64">
              <Search
                className="absolute start-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="جستجوی شرح یا کد پیگیری..."
                className="ps-9"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "همه" },
                { id: "deposit", label: "شارژ کیف پول" },
                { id: "buy_token", label: "خرید توکن" },
                { id: "sell_token", label: "فروش سهم" },
                { id: "yield_payout", label: "واریز سود" },
                { id: "withdraw", label: "برداشت" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  typeFilter === f.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              تراکنشی با این مشخصات یافت نشد.
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-right text-sm border-collapse">
                  <thead className="bg-secondary/60 text-xs text-muted-foreground border-b border-border">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">شناسه</th>
                      <th scope="col" className="px-4 py-3 font-semibold">نوع و شرح تراکنش</th>
                      <th scope="col" className="px-4 py-3 font-semibold">روش / شبکه</th>
                      <th scope="col" className="px-4 py-3 font-semibold">تاریخ</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-left">مبلغ</th>
                      <th scope="col" className="px-4 py-3 font-semibold text-center">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-muted-foreground">
                          <bdi dir="ltr">{tx.id}</bdi>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">{tx.title}</div>
                          <div className="text-[11px] text-muted-foreground font-mono">
                            مرجع: <bdi dir="ltr">{tx.txRef}</bdi>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {tx.method ?? TX_TYPE_LABELS[tx.type]}
                        </td>
                        <td className="px-4 py-3 text-xs font-mono tabular-nums whitespace-nowrap">
                          {tx.dateJalali}
                        </td>
                        <td className="px-4 py-3 text-left whitespace-nowrap">
                          <UsdValue
                            amount={tx.amountUsd}
                            showSign
                            className={`font-bold ${
                              tx.amountUsd >= 0 ? "text-emerald-700" : "text-foreground"
                            }`}
                          />
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <Badge variant="success">انجام‌شده</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Stack */}
              <div className="md:hidden space-y-3">
                {filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-border p-3.5 space-y-2 bg-secondary/20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="h-8 w-8 rounded-lg bg-background border border-border flex items-center justify-center shrink-0">
                          {tx.amountUsd >= 0 ? (
                            <ArrowDownLeft className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4 text-amber-700" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{tx.title}</p>
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {tx.dateJalali}
                          </span>
                        </div>
                      </div>
                      <UsdValue
                        amount={tx.amountUsd}
                        showSign
                        className={`text-sm font-bold shrink-0 ${
                          tx.amountUsd >= 0 ? "text-emerald-700" : "text-foreground"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Withdraw Modal */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>درخواست برداشت از کیف پول</DialogTitle>
              <DialogDescription>
                موجودی قابل برداشت:{" "}
                <UsdValue amount={state.walletBalanceUsd} className="font-bold text-primary" />
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">مبلغ برداشت (دلار)</Label>
              <Input
                id="withdraw-amount"
                type="number"
                min={10}
                max={state.walletBalanceUsd}
                dir="ltr"
                value={withdrawAmount}
                onChange={(e) => {
                  setWithdrawAmount(e.target.value);
                  setWithdrawError(null);
                }}
                className="text-left font-mono font-bold"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="withdraw-dest">مقصد تسویه</Label>
              <Input
                id="withdraw-dest"
                value={withdrawDest}
                onChange={(e) => setWithdrawDest(e.target.value)}
              />
            </div>

            {withdrawError && (
              <p role="alert" className="text-xs text-destructive font-medium">
                {withdrawError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setWithdrawOpen(false)}>
                انصراف
              </Button>
              <Button type="submit">ثبت درخواست برداشت</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
