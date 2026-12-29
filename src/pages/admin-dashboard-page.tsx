import { useState } from "react"
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react"
import { Link } from "react-router"

import { CompanyLogo } from "@/components/shared/company-logo"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/features/auth/lib/auth-store"
import {
  companyModerationMeta,
  useCompaniesStore,
  type CompanyModerationStatus,
  type CompanyRecord,
} from "@/features/companies/lib/companies-store"
import { SelectField } from "@/features/jobs/components/filter-fields"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"

export function AdminDashboardPage() {
  const { user } = useAuth()
  const { allRecords, adminError, approveCompany, rejectCompany } = useCompaniesStore()
  const { allJobs } = useJobsStore()

  const [statusFilter, setStatusFilter] = useState<"all" | CompanyModerationStatus>("pending")
  const [rejectTarget, setRejectTarget] = useState<CompanyRecord | null>(null)
  const [rejectComment, setRejectComment] = useState("")
  const [actionError, setActionError] = useState<string | null>(null)

  const pendingCount = allRecords.filter((r) => r.moderationStatus === "pending").length
  const approvedCount = allRecords.filter((r) => r.moderationStatus === "approved").length
  const rejectedCount = allRecords.filter((r) => r.moderationStatus === "rejected").length

  const filtered = allRecords.filter((r) => {
    if (statusFilter === "all") return true
    return r.moderationStatus === statusFilter
  })

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rejectTarget) return
    setActionError(null)
    try {
      await rejectCompany(rejectTarget.company.id, rejectComment)
      setRejectTarget(null)
      setRejectComment("")
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось вернуть профиль на доработку."))
    }
  }

  const handleApprove = async (companyId: string) => {
    setActionError(null)
    try {
      await approveCompany(companyId)
    } catch (err) {
      setActionError(getErrorMessage(err, "Не удалось подтвердить компанию."))
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs tracking-wider text-brand-strong uppercase">
            <ShieldCheck className="size-3.5" />
            Админ-панель Upward.
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Модерация компаний
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Проверка реквизитов, профилей работодателей и допуск компаний к публикации в каталоге.
            {user ? ` · ${user.email}` : ""}
          </p>
        </div>

        <Link
          to="/companies"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "self-start rounded-xl border-slate-200 bg-white md:self-auto"
          )}
        >
          <Building2 className="size-4" />
          Публичный каталог
          <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {/* Stats */}
      <dl className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { icon: Clock, label: "Ожидают проверки", value: pendingCount, accent: true },
          { icon: CheckCircle2, label: "Подтверждено", value: approvedCount, accent: false },
          { icon: XCircle, label: "На доработке", value: rejectedCount, accent: false },
          { icon: Briefcase, label: "Вакансий в поиске", value: allJobs.length, accent: false },
        ].map(({ icon: Icon, label, value, accent }) => (
          <div key={label} className="surface rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
              <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand-strong">
                <Icon className="size-4" />
              </span>
            </div>
            <dd
              className={cn(
                "mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
                accent ? "text-brand-strong" : "text-foreground"
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Main list */}
      {(actionError || adminError) && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
        >
          {actionError || adminError}
        </div>
      )}

      <section className="surface mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs tracking-wider text-muted-foreground uppercase">Заявки</p>
            <h2 className="mt-1 text-2xl font-[550] tracking-tight">Профили компаний</h2>
          </div>

          <SelectField
            className="w-full sm:w-56"
            label="Статус"
            value={statusFilter === "all" ? "" : statusFilter}
            onChange={(v) => setStatusFilter((v || "all") as "all" | CompanyModerationStatus)}
            placeholder={`Все компании (${allRecords.length})`}
            options={[
              { value: "pending", label: `На модерации (${pendingCount})` },
              { value: "approved", label: `Подтверждённые (${approvedCount})` },
              { value: "rejected", label: `На доработке (${rejectedCount})` },
              { value: "draft", label: "Черновики" },
            ]}
          />
        </div>

        {filtered.length > 0 ? (
          <ul className="mt-6 space-y-5">
            {filtered.map((rec) => {
              const meta = companyModerationMeta[rec.moderationStatus]
              const isApproved = rec.moderationStatus === "approved"

              return (
                <li
                  key={rec.company.id}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
                >
                  <div className="p-5 sm:p-6">
                    {/* Top identity & status */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <CompanyLogo company={rec.company} className="size-12 shrink-0 rounded-xl" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-[550] tracking-tight text-slate-950">
                              {rec.company.name}
                            </h3>
                            <Badge className={cn("rounded-lg border", meta.badgeClass)}>
                              {meta.label}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            {rec.company.industry} · Основана в {rec.profile.founded} · Команда{" "}
                            {rec.profile.employeesShort}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Заявка: {rec.submittedAt}
                            {rec.reviewedAt ? ` · ${rec.reviewedAt}` : ""}
                          </p>
                        </div>
                      </div>

                      <Link
                        to={`/companies/${rec.company.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "shrink-0 self-start rounded-xl border-slate-200 bg-white text-xs"
                        )}
                      >
                        Открыть профиль
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>

                    {/* Verification details strip */}
                    <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <dt className="text-muted-foreground">БИН / рег. номер</dt>
                        <dd className="mt-0.5 font-[550] text-slate-900 tabular-nums">
                          {rec.verification.bin || "Не указан"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Официальный сайт</dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1 font-[550] text-brand-strong">
                          <Globe className="size-3" />
                          <span className="truncate">{rec.profile.website}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Контактное лицо</dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1 text-slate-900">
                          <User className="size-3 text-slate-400" />
                          <span className="truncate">{rec.verification.contactName}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Корпоративный email</dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1 text-slate-900">
                          <Mail className="size-3 text-slate-400" />
                          <span className="truncate">{rec.verification.contactEmail}</span>
                        </dd>
                      </div>
                    </dl>

                    {/* Tagline, about & stack */}
                    <p className="mt-4 text-sm font-[550] text-foreground">{rec.profile.tagline}</p>
                    {rec.profile.about[0] && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {rec.profile.about[0]}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 text-brand" />
                        {rec.company.city}
                      </span>
                      {rec.profile.stack.slice(0, 6).map((tech) => (
                        <Badge key={tech} variant="default" className="text-[11px]">
                          {tech}
                        </Badge>
                      ))}
                    </div>

                    {rec.moderationComment && (
                      <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                        <span className="font-[550]">Причина возврата: </span>
                        {rec.moderationComment}
                      </div>
                    )}

                    {/* Moderation actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="default"
                        className="rounded-xl border-rose-200 bg-white text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setRejectTarget(rec)
                          setRejectComment(rec.moderationComment ?? "")
                        }}
                      >
                        <XCircle className="size-4" />
                        {rec.moderationStatus === "rejected"
                          ? "Изменить причину отказа"
                          : "На доработку"}
                      </Button>

                      {!isApproved && (
                        <Button
                          type="button"
                          variant="brand"
                          size="default"
                          className="rounded-xl text-xs"
                          onClick={() => void handleApprove(rec.company.id)}
                        >
                          <CheckCircle2 className="size-4" />
                          Подтвердить компанию
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Заявок с выбранным статусом сейчас нет.
            </p>
          </div>
        )}
      </section>

      {/* Reject with comment dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleConfirmReject} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Вернуть профиль на доработку</DialogTitle>
              <DialogDescription>
                Укажите комментарий для работодателя «{rejectTarget?.company.name}» — он увидит его
                в своём кабинете и конструкторе.
              </DialogDescription>
            </DialogHeader>

            <textarea
              rows={4}
              required
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              placeholder="Например: Укажите действующий корпоративный домен и дополните описание деятельности компании…"
              className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-xl border-slate-200 bg-white"
                onClick={() => setRejectTarget(null)}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                size="lg"
                className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              >
                Отправить на доработку
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
