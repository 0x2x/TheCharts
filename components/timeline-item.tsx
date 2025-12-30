"use client"

import type { FlowNode } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Circle, Diamond, Square, Type, Hexagon } from "lucide-react"
import { format } from "date-fns"

interface TimelineItemProps {
  node: FlowNode
  onClick: () => void
}

export function TimelineItem({ node, onClick }: TimelineItemProps) {
  const getNodeIcon = () => {
    switch (node.type) {
      case "start":
      case "end":
        return <Circle className="h-4 w-4" />
      case "decision":
        return <Diamond className="h-4 w-4" />
      case "text":
        return <Type className="h-4 w-4" />
      case "custom":
        return <Hexagon className="h-4 w-4" />
      default:
        return <Square className="h-4 w-4" />
    }
  }

  const getStatusColor = () => {
    switch (node.metadata?.status) {
      case "completed":
        return "bg-primary/20 border-primary text-primary"
      case "in-progress":
        return "bg-chart-2/20 border-chart-2 text-chart-2"
      case "blocked":
        return "bg-destructive/20 border-destructive text-destructive"
      default:
        return "bg-muted border-border text-foreground"
    }
  }

  return (
    <div
      className={cn(
        "flex cursor-pointer items-start gap-4 rounded-lg border-2 p-4 transition-all hover:shadow-lg",
        getStatusColor(),
      )}
      onClick={onClick}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background/50">
        {getNodeIcon()}
      </div>

      <div className="flex-1 space-y-1">
        <div className="font-semibold">{node.label}</div>
        <div className="text-xs opacity-75">
          {node.metadata?.dueDate && <div>Due: {format(new Date(node.metadata.dueDate), "MMM dd, yyyy")}</div>}
          {node.metadata?.owner && <div>Owner: {node.metadata.owner}</div>}
          {node.metadata?.priority && <div>Priority: {node.metadata.priority}</div>}
        </div>
      </div>

      <div className="shrink-0 text-xs font-medium uppercase">{node.metadata?.status || "pending"}</div>
    </div>
  )
}
