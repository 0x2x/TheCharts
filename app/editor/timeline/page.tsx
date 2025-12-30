"use client"

import { useEffect, useState } from "react"
import { useFlowStore } from "@/lib/flow-store"
import { Button } from "@/components/ui/button"
import { GitBranch, ChevronLeft } from "lucide-react"
import Link from "next/link"
import { TimelineItem } from "@/components/timeline-item"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function TimelinePage() {
  const [mounted, setMounted] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>("all")

  const currentChart = useFlowStore((state) => state.getCurrentChart())

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const nodesWithDates = (currentChart?.nodes || [])
    .filter((node) => node.metadata?.dueDate || node.metadata?.startDate)
    .sort((a, b) => {
      const dateA = new Date(a.metadata?.dueDate || a.metadata?.startDate || "")
      const dateB = new Date(b.metadata?.dueDate || b.metadata?.startDate || "")
      return dateA.getTime() - dateB.getTime()
    })

  const filteredNodes =
    filterStatus === "all" ? nodesWithDates : nodesWithDates.filter((node) => node.metadata?.status === filterStatus)

  const groupedByMonth = filteredNodes.reduce(
    (acc, node) => {
      const date = new Date(node.metadata?.dueDate || node.metadata?.startDate || "")
      const monthKey = date.toLocaleString("default", { month: "long", year: "numeric" })

      if (!acc[monthKey]) {
        acc[monthKey] = []
      }
      acc[monthKey].push(node)
      return acc
    },
    {} as Record<string, typeof nodesWithDates>,
  )

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-4">
          <Link href="/editor">
            <Button variant="ghost" size="sm" className="gap-2">
              <ChevronLeft className="h-4 w-4" />
              Back to Editor
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Timeline View</h1>
          </div>
        </div>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48 bg-transparent">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </header>

      {/* Timeline Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-4xl space-y-8">
          {Object.keys(groupedByMonth).length === 0 ? (
            <div className="flex h-96 items-center justify-center text-center">
              <div className="space-y-2">
                <p className="text-lg font-medium text-foreground">No nodes with dates</p>
                <p className="text-sm text-muted-foreground">
                  Add due dates or start dates to your nodes to see them in the timeline view
                </p>
              </div>
            </div>
          ) : (
            Object.entries(groupedByMonth).map(([month, nodes]) => (
              <div key={month}>
                <div className="mb-4 flex items-center gap-4">
                  <div className="h-px flex-1 bg-border" />
                  <h2 className="text-lg font-semibold text-foreground">{month}</h2>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <div className="space-y-3">
                  {nodes.map((node) => (
                    <TimelineItem key={node.id} node={node} onClick={() => {}} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
