import { SectionHeading } from "@/components/shared/section-heading"
import { JobCard } from "@/features/jobs/components/job-card"
import { useJobsStore } from "@/features/jobs/lib/jobs-store"
import type { Job } from "@/types/job"

function getSimilarJobs(allJobs: Job[], current: Job, limit = 3): Job[] {
  return allJobs
    .filter((j) => j.id !== current.id)
    .map((j) => {
      let score = 0
      if (j.categoryId === current.categoryId) score += 4
      if (j.companyId === current.companyId) score += 2
      if (j.format === current.format) score += 1
      if (j.level === current.level) score += 1
      return { job: j, score }
    })
    .sort((a, b) => b.score - a.score || b.job.relevance - a.job.relevance)
    .slice(0, limit)
    .map((item) => item.job)
}

export function SimilarJobs({ job }: { job: Job }) {
  const { allJobs } = useJobsStore()
  const similar = getSimilarJobs(allJobs, job, 3)

  if (!similar.length) return null

  return (
    <section className="mt-14 sm:mt-16">
      <SectionHeading
        title="Похожие вакансии"
        description="Другие актуальные предложения в этом направлении."
        href={`/jobs?category=${job.categoryId}`}
        hrefLabel="Все в категории"
      />
      <ul className="flex flex-col gap-3">
        {similar.map((item) => (
          <li key={item.id}>
            <JobCard job={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}
