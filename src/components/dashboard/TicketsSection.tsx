import * as React from "react";
import {
  CheckCircle2,
  LifeBuoy,
  MessageSquarePlus,
  Send,
  UserCheck,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePlatform } from "@/context/PlatformContext";
import type { TicketCategory, TicketPriority, TicketStatus } from "@/types/platform";

const STATUS_META: Record<
  TicketStatus,
  { label: string; variant: "warning" | "info" | "success" | "secondary" }
> = {
  open: { label: "باز", variant: "warning" },
  in_progress: { label: "در حال بررسی", variant: "info" },
  answered: { label: "پاسخ داده‌شده", variant: "success" },
  closed: { label: "بسته‌شده", variant: "secondary" },
};

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  wallet: "کیف پول و تراکنش‌ها",
  tokens: "توکنایزیشن و قیمت سهام",
  project: "اطلاعات پروژه‌های ساختمانی",
  kyc: "احراز هویت و حساب کاربری",
  technical: "پشتیبانی فنی",
};

const PRIORITY_LABELS: Record<TicketPriority, string> = {
  normal: "عادی",
  high: "مهم",
  urgent: "فوری",
};

export function TicketsSection() {
  const { projects, state, createTicket, replyTicket, updateTicketStatus } = usePlatform();
  const [selectedId, setSelectedId] = React.useState<string>(
    state.tickets[0]?.id ?? ""
  );
  const [statusFilter, setStatusFilter] = React.useState<"all" | TicketStatus>("all");
  const [newTicketOpen, setNewTicketOpen] = React.useState(false);

  // New ticket form state
  const [subject, setSubject] = React.useState("");
  const [category, setCategory] = React.useState<TicketCategory>("tokens");
  const [priority, setPriority] = React.useState<TicketPriority>("normal");
  const [relatedProjectId, setRelatedProjectId] = React.useState<string>("none");
  const [message, setMessage] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);

  // Reply input
  const [replyText, setReplyText] = React.useState("");

  const filteredTickets = React.useMemo(() => {
    return state.tickets.filter((t) =>
      statusFilter === "all" ? true : t.status === statusFilter
    );
  }, [state.tickets, statusFilter]);

  const activeTicket =
    state.tickets.find((t) => t.id === selectedId) ?? filteredTickets[0] ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setFormError("لطفاً موضوع و متن پیام را تکمیل کنید.");
      return;
    }
    const id = createTicket({
      subject: subject.trim(),
      category,
      priority,
      message: message.trim(),
      relatedProjectId: relatedProjectId === "none" ? undefined : relatedProjectId,
    });
    setSelectedId(id);
    setSubject("");
    setMessage("");
    setFormError(null);
    setNewTicketOpen(false);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyTicket(activeTicket.id, replyText.trim());
    setReplyText("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">پشتیبانی و تیکت‌ها</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            ارتباط مستقیم با تیم مالی، امور توکنایزیشن و کارشناسان پروژه‌های ساختمانی
          </p>
        </div>
        <Button onClick={() => setNewTicketOpen(true)}>
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>ثبت تیکت جدید</span>
        </Button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "همه تیکت‌ها" },
            { id: "open", label: "باز" },
            { id: "in_progress", label: "در حال بررسی" },
            { id: "answered", label: "پاسخ داده‌شده" },
            { id: "closed", label: "بسته" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatusFilter(item.id)}
            className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
              statusFilter === item.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Ticket List */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">فهرست تیکت‌های شما</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {filteredTickets.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground space-y-2">
                <LifeBuoy className="h-8 w-8 mx-auto opacity-60" aria-hidden="true" />
                <p>تیکتی در این بخش وجود ندارد.</p>
              </div>
            ) : (
              filteredTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                const statusMeta = STATUS_META[ticket.status];
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelectedId(ticket.id)}
                    className={`w-full text-start rounded-xl border p-3.5 transition-all space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-xs"
                        : "border-border/80 bg-card hover:bg-secondary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        <bdi dir="ltr">{ticket.id}</bdi>
                      </span>
                      <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    </div>
                    <p className="text-sm font-semibold text-foreground line-clamp-1">
                      {ticket.subject}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{CATEGORY_LABELS[ticket.category]}</span>
                      <span className="font-mono">{ticket.updatedAtJalali}</span>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Conversation Thread */}
        <Card className="lg:col-span-7">
          {!activeTicket ? (
            <CardContent className="py-16 text-center text-sm text-muted-foreground">
              یک تیکت را از فهرست انتخاب کنید یا تیکت جدیدی ثبت نمایید.
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-border/70 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      <bdi dir="ltr">{activeTicket.id}</bdi>
                    </Badge>
                    <Badge variant={STATUS_META[activeTicket.status].variant}>
                      {STATUS_META[activeTicket.status].label}
                    </Badge>
                    <Badge variant="secondary">
                      اولویت: {PRIORITY_LABELS[activeTicket.priority]}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateTicketStatus(
                        activeTicket.id,
                        activeTicket.status === "closed" ? "open" : "closed"
                      )
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {activeTicket.status === "closed" ? "بازگشایی تیکت" : "بستن تیکت"}
                    </span>
                  </Button>
                </div>
                <CardTitle className="text-base sm:text-lg">{activeTicket.subject}</CardTitle>
                <CardDescription className="text-xs">
                  دسته‌بندی: {CATEGORY_LABELS[activeTicket.category]} • ثبت‌شده در{" "}
                  {activeTicket.createdAtJalali}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-4 sm:p-5 space-y-4">
                <div className="space-y-3 max-h-[360px] overflow-y-auto pe-1">
                  {activeTicket.messages.map((msg) => {
                    const isSupport = msg.sender === "support";
                    return (
                      <div
                        key={msg.id}
                        className={`rounded-xl p-3.5 text-sm space-y-1.5 border ${
                          isSupport
                            ? "bg-teal-50/70 border-teal-200 me-6"
                            : "bg-secondary/50 border-border ms-6"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold inline-flex items-center gap-1.5 text-foreground">
                            {isSupport && (
                              <UserCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            )}
                            {msg.senderName}
                          </span>
                          <span className="text-muted-foreground font-mono">
                            {msg.dateJalali} • {msg.time}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                          {msg.body}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {activeTicket.status !== "closed" && (
                  <form onSubmit={handleReplySubmit} className="space-y-3 pt-2 border-t border-border">
                    <Label htmlFor="ticket-reply">ارسال پیام جدید در این تیکت</Label>
                    <Textarea
                      id="ticket-reply"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="پاسخ یا توضیحات تکمیلی خود را بنویسید..."
                      rows={3}
                    />
                    <div className="flex justify-end">
                      <Button type="submit" disabled={!replyText.trim()}>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>ارسال پاسخ</span>
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </>
          )}
        </Card>
      </div>

      {/* Create Ticket Modal */}
      <Dialog open={newTicketOpen} onOpenChange={setNewTicketOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>ثبت تیکت پشتیبانی جدید</DialogTitle>
              <DialogDescription>
                سوال یا درخواست خود را ثبت کنید تا تیم تخصصی بنیادتوکن پاسخ دهد.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="ticket-subject">موضوع تیکت</Label>
              <Input
                id="ticket-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="مثال: پیگیری واریز سود ماهانه یا انتقال توکن"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>دسته‌بندی</Label>
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as TicketCategory)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tokens">توکنایزیشن و قیمت سهام</SelectItem>
                    <SelectItem value="wallet">کیف پول و تراکنش‌ها</SelectItem>
                    <SelectItem value="project">اطلاعات پروژه‌های ساختمانی</SelectItem>
                    <SelectItem value="kyc">احراز هویت</SelectItem>
                    <SelectItem value="technical">پشتیبانی فنی</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>اولویت</Label>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as TicketPriority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">عادی</SelectItem>
                    <SelectItem value="high">مهم</SelectItem>
                    <SelectItem value="urgent">فوری</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>پروژه مرتبط (اختیاری)</Label>
              <Select value={relatedProjectId} onValueChange={setRelatedProjectId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">مربوط به پروژه خاص نیست</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title} ({p.tokenSymbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-body">متن پیام</Label>
              <Textarea
                id="ticket-body"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="جزئیات درخواست یا مشکل خود را به طور کامل شرح دهید..."
                rows={4}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-destructive font-medium">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNewTicketOpen(false)}>
                انصراف
              </Button>
              <Button type="submit">ارسال تیکت</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
