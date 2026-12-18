import { ArticlesSection } from "@/features/home/components/articles-section"
import { CategoriesSection } from "@/features/home/components/categories-section"
import { CompaniesSection } from "@/features/home/components/companies-section"
import { HeroSection } from "@/features/home/components/hero-section"
import { LatestJobsSection } from "@/features/home/components/latest-jobs-section"

export function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <LatestJobsSection />
      <CompaniesSection />
      <ArticlesSection />
    </>
  )
}
