import * as React from "react";
import { INITIAL_PLATFORM_STATE, INITIAL_PROJECTS } from "@/data/mockData";
import type {
  PlatformState,
  RealEstateProject,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  WalletTransaction,
} from "@/types/platform";

const STORAGE_KEY = "bonyad_token_platform_v1";

export interface ToastNotice {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}

interface PlatformContextValue {
  projects: RealEstateProject[];
  state: PlatformState;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  notify: (toast: Omit<ToastNotice, "id">) => void;
  getEffectiveSharePrice: (projectId: string) => number;
  buyTokens: (projectId: string, tokenCount: number) => { ok: boolean; error?: string };
  sellTokens: (projectId: string, tokenCount: number) => { ok: boolean; error?: string };
  depositWallet: (amountUsd: number, method: string, customRef?: string) => void;
  withdrawWallet: (amountUsd: number, destination: string) => { ok: boolean; error?: string };
  createTicket: (payload: {
    subject: string;
    category: TicketCategory;
    priority: TicketPriority;
    message: string;
    relatedProjectId?: string;
  }) => string;
  replyTicket: (ticketId: string, body: string) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  setVariableSimulation: (active: boolean) => void;
  setProjectSimulatedPrice: (projectId: string, priceUsd: number) => void;
  resetDemoData: () => void;
}

const PlatformContext = React.createContext<PlatformContextValue | null>(null);

interface PersistedData {
  projects: RealEstateProject[];
  state: PlatformState;
}

function loadInitialData(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { projects: INITIAL_PROJECTS, state: INITIAL_PLATFORM_STATE };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    if (!parsed.projects || !parsed.state) {
      return { projects: INITIAL_PROJECTS, state: INITIAL_PLATFORM_STATE };
    }
    return {
      projects: parsed.projects,
      state: parsed.state,
    };
  } catch {
    return { projects: INITIAL_PROJECTS, state: INITIAL_PLATFORM_STATE };
  }
}

function generateHash(prefix = "0x"): string {
  const chars = "0123456789abcdef";
  let out = prefix;
  for (let i = 0; i < 36; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function currentJalaliToday(): string {
  return "۱۴۰۵/۰۹/۱۴";
}

function currentPersianTime(): string {
  const now = new Date();
  return now.toLocaleTimeString("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const initial = React.useMemo(() => loadInitialData(), []);
  const [projects, setProjects] = React.useState<RealEstateProject[]>(initial.projects);
  const [state, setState] = React.useState<PlatformState>(initial.state);
  const [toasts, setToasts] = React.useState<ToastNotice[]>([]);

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ projects, state }));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects, state]);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = React.useCallback(
    (toast: Omit<ToastNotice, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4800);
    },
    []
  );

  const getEffectiveSharePrice = React.useCallback(
    (projectId: string) => {
      const proj = projects.find((p) => p.id === projectId);
      const basePrice = proj?.currentSharePriceUsd ?? 1.0;
      if (!state.variablePriceSimulationActive) {
        return basePrice;
      }
      return state.simulatedPriceMultiplierByProject[projectId] ?? basePrice;
    },
    [projects, state.variablePriceSimulationActive, state.simulatedPriceMultiplierByProject]
  );

  const buyTokens = React.useCallback(
    (projectId: string, tokenCount: number) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) {
        return { ok: false, error: "پروژه مورد نظر یافت نشد." };
      }
      if (!Number.isFinite(tokenCount) || tokenCount <= 0) {
        return { ok: false, error: "تعداد سهم باید عددی مثبت باشد." };
      }
      const availableTokens = project.totalTokens - project.soldTokens;
      if (project.status === "completed" || availableTokens <= 0) {
        return { ok: false, error: "ظرفیت عرضه اولیه این پروژه تکمیل شده است." };
      }
      if (tokenCount > availableTokens) {
        return { ok: false, error: "تعداد توکن درخواستی بیشتر از ظرفیت باقی‌مانده است." };
      }
      const unitPrice = project.currentSharePriceUsd;
      const totalCost = Number((tokenCount * unitPrice).toFixed(2));
      if (totalCost < project.minInvestmentUsd) {
        return {
          ok: false,
          error: `حداقل سرمایه‌گذاری در این پروژه $${project.minInvestmentUsd} است.`,
        };
      }
      if (totalCost > state.walletBalanceUsd) {
        return {
          ok: false,
          error: "موجودی کیف پول شما کافی نیست. لطفاً ابتدا کیف پول را شارژ کنید.",
        };
      }

      const txHash = generateHash("0x");
      const today = currentJalaliToday();

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const nextSold = p.soldTokens + tokenCount;
          const nextRaised = Number((p.raisedCapitalUsd + totalCost).toFixed(2));
          const hadHolding = state.holdings.some((h) => h.projectId === projectId);
          return {
            ...p,
            soldTokens: nextSold,
            raisedCapitalUsd: nextRaised,
            investorsCount: hadHolding ? p.investorsCount : p.investorsCount + 1,
          };
        })
      );

      setState((prev) => {
        const existing = prev.holdings.find((h) => h.projectId === projectId);
        const nextHoldings = existing
          ? prev.holdings.map((h) => {
              if (h.projectId !== projectId) return h;
              const newCount = h.tokensOwned + tokenCount;
              const weightedAvg =
                (h.tokensOwned * h.avgPurchasePriceUsd + totalCost) / newCount;
              return {
                ...h,
                tokensOwned: newCount,
                avgPurchasePriceUsd: Number(weightedAvg.toFixed(4)),
                lastPurchaseJalali: today,
                txHash,
              };
            })
          : [
              {
                projectId,
                tokensOwned: tokenCount,
                avgPurchasePriceUsd: unitPrice,
                realizedYieldUsd: 0,
                lastPurchaseJalali: today,
                txHash,
              },
              ...prev.holdings,
            ];

        const newTx: WalletTransaction = {
          id: `TX-${Math.floor(1000 + Math.random() * 8999)}`,
          type: "buy_token",
          title: `خرید ${tokenCount.toLocaleString("fa-IR")} توکن ${project.title}`,
          amountUsd: -totalCost,
          tokensCount: tokenCount,
          tokenSymbol: project.tokenSymbol,
          method: "کیف پول دلاری پلتفرم",
          dateJalali: today,
          status: "completed",
          txRef: `${txHash.slice(0, 6)}...${txHash.slice(-4)}`,
        };

        return {
          ...prev,
          walletBalanceUsd: Number((prev.walletBalanceUsd - totalCost).toFixed(2)),
          holdings: nextHoldings,
          transactions: [newTx, ...prev.transactions],
        };
      });

      notify({
        title: "خرید توکن با موفقیت ثبت شد",
        description: `${tokenCount.toLocaleString("fa-IR")} توکن ${project.tokenSymbol} به پورتفولیو شما اضافه شد.`,
        variant: "success",
      });

      return { ok: true };
    },
    [projects, state.walletBalanceUsd, state.holdings, notify]
  );

  const sellTokens = React.useCallback(
    (projectId: string, tokenCount: number) => {
      const project = projects.find((p) => p.id === projectId);
      const holding = state.holdings.find((h) => h.projectId === projectId);
      if (!project || !holding) {
        return { ok: false, error: "دارایی مورد نظر در سبد شما یافت نشد." };
      }
      if (!Number.isFinite(tokenCount) || tokenCount <= 0 || tokenCount > holding.tokensOwned) {
        return { ok: false, error: "تعداد توکن انتخاب‌شده نامعتبر است." };
      }

      const sellPrice = getEffectiveSharePrice(projectId);
      const totalProceeds = Number((tokenCount * sellPrice).toFixed(2));
      const txHash = generateHash("0x");
      const today = currentJalaliToday();

      setState((prev) => {
        const nextHoldings = prev.holdings
          .map((h) => {
            if (h.projectId !== projectId) return h;
            return {
              ...h,
              tokensOwned: h.tokensOwned - tokenCount,
            };
          })
          .filter((h) => h.tokensOwned > 0);

        const newTx: WalletTransaction = {
          id: `TX-${Math.floor(1000 + Math.random() * 8999)}`,
          type: "sell_token",
          title: `واگذاری ${tokenCount.toLocaleString("fa-IR")} توکن ${project.tokenSymbol} در بازار ثانویه`,
          amountUsd: totalProceeds,
          tokensCount: tokenCount,
          tokenSymbol: project.tokenSymbol,
          method: "تسویه نقدی به کیف پول",
          dateJalali: today,
          status: "completed",
          txRef: `${txHash.slice(0, 6)}...${txHash.slice(-4)}`,
        };

        return {
          ...prev,
          walletBalanceUsd: Number((prev.walletBalanceUsd + totalProceeds).toFixed(2)),
          holdings: nextHoldings,
          transactions: [newTx, ...prev.transactions],
        };
      });

      notify({
        title: "فروش توکن انجام شد",
        description: `مبلغ $${totalProceeds.toFixed(2)} به موجودی کیف پول شما واریز شد.`,
        variant: "success",
      });

      return { ok: true };
    },
    [projects, state.holdings, getEffectiveSharePrice, notify]
  );

  const depositWallet = React.useCallback(
    (amountUsd: number, method: string, customRef?: string) => {
      if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;
      const cleanAmount = Number(amountUsd.toFixed(2));
      const today = currentJalaliToday();
      const newTx: WalletTransaction = {
        id: `TX-${Math.floor(1000 + Math.random() * 8999)}`,
        type: "deposit",
        title: `شارژ کیف پول — ${method}`,
        amountUsd: cleanAmount,
        method,
        dateJalali: today,
        status: "completed",
        txRef: customRef || `DEP-${Math.floor(100000 + Math.random() * 899999)}`,
      };

      setState((prev) => ({
        ...prev,
        walletBalanceUsd: Number((prev.walletBalanceUsd + cleanAmount).toFixed(2)),
        transactions: [newTx, ...prev.transactions],
      }));

      notify({
        title: "کیف پول شارژ شد",
        description: `مبلغ $${cleanAmount.toFixed(2)} به کیف پول دلاری شما اضافه گردید.`,
        variant: "success",
      });
    },
    [notify]
  );

  const withdrawWallet = React.useCallback(
    (amountUsd: number, destination: string) => {
      if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        return { ok: false, error: "مبلغ برداشت باید بزرگتر از صفر باشد." };
      }
      if (amountUsd > state.walletBalanceUsd) {
        return { ok: false, error: "موجودی قابل برداشت کافی نیست." };
      }
      const cleanAmount = Number(amountUsd.toFixed(2));
      const today = currentJalaliToday();
      const newTx: WalletTransaction = {
        id: `TX-${Math.floor(1000 + Math.random() * 8999)}`,
        type: "withdraw",
        title: `درخواست برداشت به ${destination}`,
        amountUsd: -cleanAmount,
        method: destination,
        dateJalali: today,
        status: "completed",
        txRef: `WDR-${Math.floor(100000 + Math.random() * 899999)}`,
      };

      setState((prev) => ({
        ...prev,
        walletBalanceUsd: Number((prev.walletBalanceUsd - cleanAmount).toFixed(2)),
        transactions: [newTx, ...prev.transactions],
      }));

      notify({
        title: "برداشت ثبت شد",
        description: `درخواست تسویه $${cleanAmount.toFixed(2)} با موفقیت پردازش شد.`,
        variant: "info",
      });

      return { ok: true };
    },
    [state.walletBalanceUsd, notify]
  );

  const createTicket = React.useCallback(
    (payload: {
      subject: string;
      category: TicketCategory;
      priority: TicketPriority;
      message: string;
      relatedProjectId?: string;
    }) => {
      const id = `TKT-${Math.floor(1050 + Math.random() * 8900)}`;
      const today = currentJalaliToday();
      const time = currentPersianTime();

      const newTicket: SupportTicket = {
        id,
        subject: payload.subject,
        category: payload.category,
        priority: payload.priority,
        status: "open",
        relatedProjectId: payload.relatedProjectId,
        createdAtJalali: today,
        updatedAtJalali: today,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: "user",
            senderName: state.profile.fullName,
            body: payload.message,
            dateJalali: today,
            time,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        tickets: [newTicket, ...prev.tickets],
      }));

      notify({
        title: "تیکت جدید ثبت شد",
        description: `شماره پیگیری تیکت شما ${id} است و به تیم پشتیبانی ارجاع داده شد.`,
        variant: "success",
      });

      // Simulated fast triage response so the user sees live support interaction
      setTimeout(() => {
        setState((prev) => ({
          ...prev,
          tickets: prev.tickets.map((t) => {
            if (t.id !== id || t.messages.length > 1) return t;
            return {
              ...t,
              status: "in_progress",
              messages: [
                ...t.messages,
                {
                  id: `msg-auto-${Date.now()}`,
                  sender: "support",
                  senderName: "پشتیبانی هوشمند بنیادتوکن",
                  body: `پیام شما با کد ${id} دریافت شد. کارشناس مربوطه درخواست شما را بررسی و پاسخ دقیق را در همین گفتگو ثبت خواهد کرد.`,
                  dateJalali: today,
                  time: currentPersianTime(),
                },
              ],
            };
          }),
        }));
      }, 1400);

      return id;
    },
    [state.profile.fullName, notify]
  );

  const replyTicket = React.useCallback(
    (ticketId: string, body: string) => {
      const today = currentJalaliToday();
      const time = currentPersianTime();
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) => {
          if (t.id !== ticketId) return t;
          return {
            ...t,
            status: "open",
            updatedAtJalali: today,
            messages: [
              ...t.messages,
              {
                id: `msg-${Date.now()}`,
                sender: "user",
                senderName: prev.profile.fullName,
                body,
                dateJalali: today,
                time,
              },
            ],
          };
        }),
      }));

      notify({
        title: "پاسخ شما ارسال شد",
        variant: "info",
      });
    },
    [notify]
  );

  const updateTicketStatus = React.useCallback((ticketId: string, status: TicketStatus) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, updatedAtJalali: currentJalaliToday() } : t
      ),
    }));
  }, []);

  const setVariableSimulation = React.useCallback((active: boolean) => {
    setState((prev) => ({
      ...prev,
      variablePriceSimulationActive: active,
    }));
  }, []);

  const setProjectSimulatedPrice = React.useCallback(
    (projectId: string, priceUsd: number) => {
      setState((prev) => ({
        ...prev,
        simulatedPriceMultiplierByProject: {
          ...prev.simulatedPriceMultiplierByProject,
          [projectId]: Number(priceUsd.toFixed(2)),
        },
      }));
    },
    []
  );

  const resetDemoData = React.useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProjects(INITIAL_PROJECTS);
    setState(INITIAL_PLATFORM_STATE);
    notify({
      title: "اطلاعات پیش‌فرض بازیابی شد",
      description: "تمامی موجودی‌ها، توکن‌ها و تیکت‌ها به حالت اولیه بازنشانی شدند.",
      variant: "info",
    });
  }, [notify]);

  return (
    <PlatformContext.Provider
      value={{
        projects,
        state,
        toasts,
        dismissToast,
        notify,
        getEffectiveSharePrice,
        buyTokens,
        sellTokens,
        depositWallet,
        withdrawWallet,
        createTicket,
        replyTicket,
        updateTicketStatus,
        setVariableSimulation,
        setProjectSimulatedPrice,
        resetDemoData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = React.useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
