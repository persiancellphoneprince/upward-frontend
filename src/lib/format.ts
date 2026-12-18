import type { Currency } from "@/types/job"

const nf = new Intl.NumberFormat("ru-RU")

export const currencySymbols: Record<Currency, string> = {
  KZT: "₸",
  RUB: "₽",
  USD: "$",
  EUR: "€",
}

export const currencyOptions: { value: Currency; label: string; symbol: string }[] = [
  { value: "KZT", label: "₸ Тенге (KZT)", symbol: "₸" },
  { value: "RUB", label: "₽ Рубли (RUB)", symbol: "₽" },
  { value: "USD", label: "$ Доллары (USD)", symbol: "$" },
  { value: "EUR", label: "€ Евро (EUR)", symbol: "€" },
]

export function formatSalary(
  from?: number,
  to?: number,
  currency: Currency = "KZT"
): string {
  const sym = currencySymbols[currency] ?? "₸"
  if (from && to) return `${nf.format(from)} – ${nf.format(to)} ${sym}`
  if (from) return `от ${nf.format(from)} ${sym}`
  if (to) return `до ${nf.format(to)} ${sym}`
  return "По договорённости"
}

export const currencyToKztRate: Record<Currency, number> = {
  KZT: 1,
  RUB: 5.5,
  USD: 500,
  EUR: 540,
}

export function toKzt(amount: number, currency: Currency = "KZT"): number {
  return Math.round(amount * (currencyToKztRate[currency] ?? 1))
}

export function pluralVacancies(n: number): string {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return `${n} вакансия`
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return `${n} вакансии`
  return `${n} вакансий`
}

export function formatPosted(days: number): string {
  if (days === 0) return "Сегодня"
  if (days === 1) return "Вчера"
  if (days < 5) return `${days} дня назад`
  return `${days} дн. назад`
}
