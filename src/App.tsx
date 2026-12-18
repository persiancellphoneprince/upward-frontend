import { BrowserRouter, Route, Routes } from "react-router"

import { SiteLayout } from "@/components/layout/site-layout"
import { RequireAuth } from "@/features/auth/components/require-auth"
import { AboutPage } from "@/pages/about-page"
import { AdminDashboardPage } from "@/pages/admin-dashboard-page"
import { ArticlesPage } from "@/pages/articles-page"
import { CareerTestPage } from "@/pages/career-test-page"
import { CompaniesPage } from "@/pages/companies-page"
import { CompanyBuilderPage } from "@/pages/company-builder-page"
import { CompanyDetailPage } from "@/pages/company-detail-page"
import { EmployerCandidatePage } from "@/pages/employer-candidate-page"
import { EmployerDashboardPage } from "@/pages/employer-dashboard-page"
import { EmployersPage } from "@/pages/employers-page"
import { HomePage } from "@/pages/home-page"
import { JobDetailPage } from "@/pages/job-detail-page"
import { JobsPage } from "@/pages/jobs-page"
import { LoginPage } from "@/pages/login-page"
import { PlaceholderPage } from "@/pages/placeholder-page"
import { RegisterPage } from "@/pages/register-page"
import { ResumeBuilderPage } from "@/pages/resume-builder-page"
import { SeekerApplicationPage } from "@/pages/seeker-application-page"
import { SeekerDashboardPage } from "@/pages/seeker-dashboard-page"
import { VacancyBuilderPage } from "@/pages/vacancy-builder-page"

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:id" element={<CompanyDetailPage />} />
          <Route path="articles" element={<ArticlesPage />} />
          <Route path="articles/:id" element={<ArticlesPage />} />
          <Route path="career-test" element={<CareerTestPage />} />
          <Route path="employers" element={<EmployersPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="dashboard" element={<RequireAuth role="seeker"><SeekerDashboardPage /></RequireAuth>} />
          <Route path="dashboard/applications/:id" element={<RequireAuth role="seeker"><SeekerApplicationPage /></RequireAuth>} />
          <Route path="employer" element={<RequireAuth role="employer"><EmployerDashboardPage /></RequireAuth>} />
          <Route path="employer/company/builder" element={<RequireAuth role="employer"><CompanyBuilderPage /></RequireAuth>} />
          <Route path="employer/candidates/:id" element={<RequireAuth role="employer"><EmployerCandidatePage /></RequireAuth>} />
          <Route path="employer/jobs/new" element={<RequireAuth role="employer"><VacancyBuilderPage /></RequireAuth>} />
          <Route path="employer/jobs/:id/edit" element={<RequireAuth role="employer"><VacancyBuilderPage /></RequireAuth>} />
          <Route path="admin" element={<RequireAuth role="admin"><AdminDashboardPage /></RequireAuth>} />
          <Route path="resume/builder" element={<RequireAuth role="seeker"><ResumeBuilderPage /></RequireAuth>} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<PlaceholderPage title="Страница не найдена" description="Проверьте адрес или вернитесь на главную." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
