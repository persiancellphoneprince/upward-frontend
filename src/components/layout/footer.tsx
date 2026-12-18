import { Link } from "react-router"

import { Logo } from "@/components/shared/logo"

const columns = [
  {
    title: "Соискателям",
    links: [
      { label: "Поиск работы", to: "/jobs" },
      { label: "Конструктор резюме", to: "/resume/builder" },
      { label: "Кабинет соискателя", to: "/dashboard" },
    ],
  },
  {
    title: "Работодателям",
    links: [
      { label: "Для работодателей", to: "/employers" },
      { label: "Создать вакансию", to: "/employer/jobs/new" },
      { label: "Кабинет работодателя", to: "/employer" },
    ],
  },
  {
    title: "Платформа",
    links: [
      { label: "О платформе", to: "/about" },
      { label: "Карьерные советы", to: "/articles" },
      { label: "Профориентация", to: "/career-test" },
    ],
  },
]

const socials = [
  { label: "Telegram", short: "TG", href: "https://t.me" },
  { label: "VK", short: "VK", href: "https://vk.com" },
  { label: "LinkedIn", short: "in", href: "https://linkedin.com" },
]

export function Footer() {
  return (
    <footer className="relative isolate mt-24">
      <div className="w-full border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-10">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:mt-4">
              Платформа для поиска работы и найма сотрудников. Соединяем талантливых специалистов и компании.
            </p>
            <div className="mt-4 flex gap-2 sm:mt-5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-9 place-items-center rounded-full border border-slate-200 bg-white text-xs font-semibold text-foreground/70 outline-none transition-colors hover:border-brand hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand/30"
                >
                  {s.short}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 md:contents">
            {columns.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h3 className="text-sm font-semibold">{c.title}</h3>
                <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="text-sm text-muted-foreground transition-colors hover:text-brand-strong">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {new Date().getFullYear()} Upward. Все права защищены.</p>
            <div className="flex gap-5">
              <Link to="/about" className="hover:text-foreground">О сервисе</Link>
              <Link to="/companies" className="hover:text-foreground">Компании</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
