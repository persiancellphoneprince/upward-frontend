import { Link } from "react-router"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PlaceholderPage({ title = "Страница в разработке", description = "Этот раздел появится на следующих этапах." }: { title?: string; description?: string }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-3 text-muted-foreground">{description}</p>
      <Link to="/" className={cn(buttonVariants({ variant: "brand", size: "lg" }), "mt-6 rounded-xl")}>На главную</Link>
    </div>
  )
}
