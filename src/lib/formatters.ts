const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatPersianNumber(value: number, maxFractionDigits = 0): string {
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatUsd(amount: number, showSign = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);

  const prefix = amount < 0 ? "-" : showSign && amount > 0 ? "+" : "";
  return `${prefix}$${formatted}`;
}

export function formatUsdPersian(amount: number): string {
  const formatted = new Intl.NumberFormat("fa-IR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  const prefix = amount < 0 ? "−" : "";
  return `${prefix}${formatted} دلار`;
}

export function formatToman(amountToman: number): string {
  return `${new Intl.NumberFormat("fa-IR").format(Math.round(amountToman))} تومان`;
}

export function formatPercent(value: number, showSign = false): string {
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(abs);
  const prefix = value < 0 ? "−" : showSign && value > 0 ? "+" : "";
  return `${prefix}${formatted}٪`;
}

export function shortenHash(hash: string, start = 6, end = 4): string {
  if (hash.length <= start + end + 3) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}
