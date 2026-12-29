import { useState } from "react"
import { CheckCircle2, FileText, Loader2, Send } from "lucide-react"
import { Link } from "react-router"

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
import { useResumesStore } from "@/features/resumes/lib/resumes-store"
import { getErrorMessage } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import type { Job } from "@/types/job"
import type { ResumeDraft } from "@/types/resume"

export interface SubmittedApplication {
  resumeId?: string
  resumeTitle: string
  resumeDraft?: ResumeDraft
  coverLetter: string
  submittedAt: string
}

interface ApplyDialogProps {
  job: Job
  open: boolean
  onOpenChange: (open: boolean) => void
  application: SubmittedApplication | null
  onSubmit: (app: SubmittedApplication) => Promise<void> | void
  onWithdraw: () => Promise<void> | void
}

const MAX_COVER_LEN = 600

export function ApplyDialog({
  job,
  open,
  onOpenChange,
  application,
  onSubmit,
  onWithdraw,
}: ApplyDialogProps) {
  const { resumes } = useResumesStore()
  const availableResumes = resumes.filter((r) => r.visible)
  const allowsNoResume = job.extras.includes("no-resume")
  const [selectedResumeId, setSelectedResumeId] = useState<string>(
    () => availableResumes[0]?.id ?? ""
  )
  const [coverLetter, setCoverLetter] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResumeId && !allowsNoResume) {
      setError("Выберите резюме для отправки отклика.")
      return
    }
    setError("")
    setSubmitting(true)

    try {
      const chosen = availableResumes.find((r) => r.id === selectedResumeId)
      await onSubmit({
        resumeId: chosen?.id,
        resumeTitle: chosen ? chosen.title : "Без резюме",
        resumeDraft: chosen?.draft,
        coverLetter: coverLetter.trim(),
        submittedAt: "Только что",
      })
    } catch (err) {
      setError(getErrorMessage(err, "Не удалось отправить отклик."))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {application ? (
          <div className="state-morph space-y-5 py-2">
            <div className="flex flex-col items-center text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <CheckCircle2 className="size-7" />
              </span>
              <DialogHeader className="mt-4 items-center pr-0 text-center">
                <DialogTitle>Отклик отправлен</DialogTitle>
                <DialogDescription>
                  Ваш отклик на вакансию «{job.title}» в {job.companyName} успешно отправлен.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="space-y-2.5 rounded-xl border border-sky-100 bg-sky-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Статус</span>
                <Badge variant="brand">Отправлен</Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Резюме</span>
                <span className="truncate text-right text-foreground">{application.resumeTitle}</span>
              </div>
              {application.coverLetter && (
                <div className="border-t border-sky-100 pt-2.5">
                  <p className="text-xs text-muted-foreground">Сопроводительное письмо</p>
                  <p className="mt-1 whitespace-pre-line text-foreground/90">{application.coverLetter}</p>
                </div>
              )}
            </div>

            <DialogFooter className="sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => {
                  onWithdraw()
                  onOpenChange(false)
                }}
              >
                Отозвать отклик
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Link
                  to="/jobs"
                  onClick={() => onOpenChange(false)}
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-xl")}
                >
                  К вакансиям
                </Link>
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="rounded-xl"
                  onClick={() => onOpenChange(false)}
                >
                  Готово
                </Button>
              </div>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <DialogHeader>
              <DialogTitle>Отклик на вакансию</DialogTitle>
              <DialogDescription>
                {job.title} · {job.companyName}
              </DialogDescription>
            </DialogHeader>

            {/* Step 1: Select resume */}
            <fieldset className="space-y-2.5">
              <legend className="text-sm text-foreground">Выберите резюме</legend>
              <div className="space-y-2">
                {availableResumes.map((resume) => {
                  const active = selectedResumeId === resume.id
                  return (
                    <label
                      key={resume.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                        active
                          ? "border-brand bg-brand-soft/60 ring-2 ring-brand/20"
                          : "border-border bg-white hover:border-sky-200 hover:bg-sky-50"
                      )}
                    >
                      <input
                        type="radio"
                        name="resume"
                        value={resume.id}
                        checked={active}
                        onChange={() => {
                          setSelectedResumeId(resume.id)
                          setError("")
                        }}
                        className="mt-1 size-4 accent-sky-600"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <FileText className="size-4 shrink-0 text-brand" />
                          <span className="truncate text-sm text-foreground">{resume.title}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {resume.experience} · {resume.updatedAt}
                        </p>
                      </div>
                    </label>
                  )
                })}

                {allowsNoResume && (
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                      selectedResumeId === ""
                        ? "border-brand bg-brand-soft/60 ring-2 ring-brand/20"
                        : "border-border bg-white hover:border-sky-200 hover:bg-sky-50"
                    )}
                  >
                    <input
                      type="radio"
                      name="resume"
                      value=""
                      checked={selectedResumeId === ""}
                      onChange={() => {
                        setSelectedResumeId("")
                        setError("")
                      }}
                      className="mt-1 size-4 accent-sky-600"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-sm text-foreground">Откликнуться без резюме</span>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Работодатель принимает отклики на эту вакансию без резюме
                      </p>
                    </div>
                  </label>
                )}
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
            </fieldset>

            {/* Step 2: Optional cover letter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="cover-letter" className="text-foreground">
                  Сопроводительное письмо <span className="text-muted-foreground">(необязательно)</span>
                </label>
                <span className="text-xs text-muted-foreground">
                  {coverLetter.length}/{MAX_COVER_LEN}
                </span>
              </div>
              <textarea
                id="cover-letter"
                rows={4}
                maxLength={MAX_COVER_LEN}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Коротко расскажите, почему вам интересна эта роль и чем ваш опыт будет полезен команде..."
                className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-2.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/25"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-xl"
                disabled={submitting}
                onClick={() => onOpenChange(false)}
              >
                Отмена
              </Button>
              <Button
                type="submit"
                variant="brand"
                size="lg"
                className="rounded-xl"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Отправляем…
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Отправить отклик
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
