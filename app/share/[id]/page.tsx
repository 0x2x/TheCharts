"use client"

import { useEffect, useState, use } from "react"
import { useFlowStore } from "@/lib/flow-store"
import { Button } from "@/components/ui/button"
import { GitBranch, Lock, Eye } from "lucide-react"
import Link from "next/link"
import type { FlowChart } from "@/lib/types"

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [mounted, setMounted] = useState(false)
  const [sharedChart, setSharedChart] = useState<FlowChart | null>(null)
  const [permission, setPermission] = useState<"view" | "edit">("view")

  const sharedCharts = useFlowStore((state) => state.sharedCharts)
  const charts = useFlowStore((state) => state.charts)

  useEffect(() => {
    setMounted(true)
    const shareData = sharedCharts[resolvedParams.id]

    if (shareData) {
      const chart = charts.find((c) => c.id === shareData.chartId)
      if (chart) {
        setSharedChart(chart)
        setPermission(shareData.permission)
      }
    }
  }, [resolvedParams.id, sharedCharts, charts])

  if (!mounted) {
    return null
  }

  if (!sharedChart) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
        <div className="text-center">
          <Lock className="mx-auto h-12 w-12 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">Chart Not Found</h1>
          <p className="mt-2 text-muted-foreground">This shared link is invalid or has expired.</p>
          <Link href="/">
            <Button className="mt-6">Go to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-4">
          <GitBranch className="h-5 w-5 text-primary" />
          <div>
            <h1 className="text-lg font-semibold text-foreground">{sharedChart.name}</h1>
            <p className="text-xs text-muted-foreground">
              {permission === "view" ? "View-only" : "Editable"} shared link
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-1.5 text-sm">
            {permission === "view" ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span className="capitalize">{permission} Mode</span>
          </div>
          <Link href="/">
            <Button variant="outline" className="bg-transparent">
              Go to Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="relative h-full">
          {sharedChart.nodes.map((node) => (
            <div
              key={node.id}
              className="absolute rounded-lg border-2 border-primary/50 bg-card p-3 shadow-lg"
              style={{
                left: node.x,
                top: node.y,
                width: node.width,
                minHeight: node.height,
              }}
            >
              <div className="text-sm font-medium text-foreground">{node.label}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
