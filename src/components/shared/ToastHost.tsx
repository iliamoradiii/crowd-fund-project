import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { cn } from "@/lib/utils";

export function ToastHost() {
  const { toasts, dismissToast } = usePlatform();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 start-4 z-[60] flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg bg-background/95 backdrop-blur-sm transition-all",
            toast.variant === "success" && "border-emerald-200 bg-emerald-50/95 text-emerald-950",
            toast.variant === "error" && "border-red-200 bg-red-50/95 text-red-950",
            toast.variant === "info" && "border-sky-200 bg-sky-50/95 text-sky-950"
          )}
        >
          {toast.variant === "success" && (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {toast.variant === "error" && (
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          {toast.variant === "info" && (
            <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-snug">{toast.title}</p>
            {toast.description && (
              <p className="mt-1 text-xs opacity-90 leading-relaxed">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-md p-1 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">بستن اعلان</span>
          </button>
        </div>
      ))}
    </div>
  );
}
