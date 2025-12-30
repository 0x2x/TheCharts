"use client"

import type { WorkflowCard } from "@/lib/types"
import { Button } from "./ui/button"
import { Trash2, GitBranch } from "lucide-react"
import { cn } from "@/lib/utils"

interface WorkflowCardComponentProps {
  card: WorkflowCard
  onDelete: () => void
  onConvertToNode: () => void
}

export function WorkflowCardComponent({ card, onDelete, onConvertToNode }: WorkflowCardComponentProps) {
  return (
    <div className={cn("group rounded-lg border-2 border-border bg-card p-3 transition-all hover:shadow-lg")}>
      <div className="flex items-start justify-between gap-2">
        <p className="flex-1 text-sm text-foreground">{card.content}</p>
        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={onConvertToNode}>
            <GitBranch className="h-3 w-3" />
          </Button>
          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={onDelete}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      {card.nodeId && (
        <div className="mt-2 flex items-center gap-1 text-xs text-primary">
          <GitBranch className="h-3 w-3" />
          <span>Linked to node</span>
        </div>
      )}
    </div>
  )
}
