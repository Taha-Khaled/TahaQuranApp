const EASTERN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Replaces Western digits 0–9 with Eastern Arabic digits ٠–٩ (FR-005, research R4). */
export function toArabicDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, d => EASTERN[Number(d)] ?? d);
}
