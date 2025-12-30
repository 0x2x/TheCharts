import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GitBranch, Calendar, Kanban } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2">
              <GitBranch className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-semibold text-foreground">FlowChart Builder</h1>
            </div>
            <nav className="flex items-center gap-4">
              <Link href="/editor">
                <Button variant="ghost">Editor</Button>
              </Link>
              <Link href="/workflow">
                <Button variant="ghost">Workflow Board</Button>
              </Link>
            </nav>
          </div>
        </header>

        <main className="container mx-auto flex flex-1 flex-col items-center justify-center px-6 py-20">
          <div className="max-w-3xl text-center">
            <h2 className="text-balance text-5xl font-bold leading-tight text-foreground">
              Build powerful flow charts with ease
            </h2>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              Create, visualize, and manage complex workflows with our modern drag-and-drop editor. Import, export, and
              collaborate on flow charts with your team.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/editor">
                <Button size="lg" className="gap-2">
                  <GitBranch className="h-5 w-5" />
                  Start Building
                </Button>
              </Link>
              <Link href="/workflow">
                <Button size="lg" variant="outline" className="gap-2 bg-transparent">
                  <Kanban className="h-5 w-5" />
                  Workflow Board
                </Button>
              </Link>
            </div>

            <div className="mt-20 grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <GitBranch className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Drag & Drop</h3>
                <p className="text-balance text-sm text-muted-foreground">
                  Intuitive canvas with node types, connections, zoom, and pan
                </p>
              </div>

              <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Timeline View</h3>
                <p className="text-balance text-sm text-muted-foreground">
                  Visualize your flow charts chronologically with metadata
                </p>
              </div>

              <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Kanban className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">Workflow Board</h3>
                <p className="text-balance text-sm text-muted-foreground">
                  Manage tasks with a Kanban-style board synced to your charts
                </p>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-border bg-card">
          <div className="container mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
            Built with Next.js and Tailwind CSS
          </div>
        </footer>
      </div>
    </div>
  )
}
