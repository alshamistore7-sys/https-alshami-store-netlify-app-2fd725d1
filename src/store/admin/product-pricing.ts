/** Editor currency is presentation only; existing catalog accounting remains SAR. */
export function editorAmount(amountSar: number, rate: number): number {
  return Number((amountSar * rate).toFixed(6));
}

export function accountingAmount(amount: string, rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("سعر صرف غير صالح");
  return Number((Number(amount) / rate).toFixed(6));
}