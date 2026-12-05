import { formatUsd } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface UsdValueProps {
  amount: number;
  showSign?: boolean;
  className?: string;
}

/**
 * Renders USD amounts safely in RTL layouts using LTR bidi isolation
 * so minus/plus signs and the dollar symbol never invert visually.
 */
export function UsdValue({ amount, showSign = false, className }: UsdValueProps) {
  return (
    <bdi
      dir="ltr"
      className={cn("inline-block font-mono tabular-nums", className)}
    >
      {formatUsd(amount, showSign)}
    </bdi>
  );
}
