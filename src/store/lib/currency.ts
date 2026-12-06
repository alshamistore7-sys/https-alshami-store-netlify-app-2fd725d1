import type { Product } from "@/store/types";

export const CURRENCIES = [
  { code: "SAR", label: "ريال سعودي", symbol: "ر.س", rate: 1 },
  { code: "YER", label: "ريال يمني", symbol: "ر.ي", rate: 140 },
  { code: "USD", label: "دولار أمريكي", symbol: "$", rate: 0.266 },
  { code: "AED", label: "درهم إماراتي", symbol: "د.إ", rate: 0.979 },
] as const;

export type CurrencyCode = string;
export interface CurrencyDefinition {
  code: string;
  label: string;
  symbol: string;
  rate: number;
}
export const BASE_CURRENCY: CurrencyCode = "SAR";

export function getCurrency(code: string) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function convertFromSar(
  amountSar: number,
  code: string,
  customRates?: Record<string, number>,
): number {
  if (code === BASE_CURRENCY) return amountSar;
  const rate = customRates?.[code] ?? getCurrency(code).rate;
  return amountSar * rate;
}

export function formatPriceIn(
  amountSar: number,
  code: string,
  customRates?: Record<string, number>,
  currencies: readonly CurrencyDefinition[] = CURRENCIES,
): string {
  const cur = currencies.find((c) => c.code === code) ?? getCurrency(code);
  const converted = convertFromSar(amountSar, code, customRates);
  const rounded = code === "YER" ? Math.round(converted) : Math.round(converted * 100) / 100;
  return `${rounded.toLocaleString("ar-EG")} ${cur.symbol}`;
}

export function productCostPrice(p: Product): number {
  return p.costPrice ?? Math.round(p.price * 0.6 * 100) / 100;
}
