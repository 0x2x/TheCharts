"use client"

import type { FlowNode } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Circle, Diamond, Square, Type, Hexagon, Trash2 } from "lucide-react"
import { Button } from "./ui/button"

interface FlowNodeComponentProps {
  node: FlowNode
  isSelected: boolean
  onSelect: () => void
  onUpdate: (updates: Partial<FlowNode>) => void
  onDelete: () => void
  scale: number
}

export function FlowNodeComponent({ node, isSelected, onSelect, onUpdate, onDelete, scale }: FlowNodeComponentProps) {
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

  const getNodeColors = () => {
    switch (node.type) {
      case "start":
        return "bg-primary/20 border-primary text-primary"
      case "end":
        return "bg-destructive/20 border-destructive text-destructive"
      case "decision":
        return "bg-chart-2/20 border-chart-2 text-chart-2"
      case "text":
        return "bg-muted border-border text-foreground"
      case "custom":
        return "bg-chart-3/20 border-chart-3 text-chart-3"
      default:
        return "bg-card border-border text-foreground"
    }
  }

  const getStatusColor = () => {
    if (!node.metadata?.status) return ""
    switch (node.metadata.status) {
      case "completed":
        return "border-l-4 border-l-primary"
      case "in-progress":
        return "border-l-4 border-l-chart-2"
      case "blocked":
        return "border-l-4 border-l-destructive"
      default:
        return "border-l-4 border-l-muted"
    }
  }

  return (
    <div
      className={cn(
        "absolute cursor-move rounded-lg border-2 p-3 transition-all hover:shadow-lg",
        getNodeColors(),
        getStatusColor(),
        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
      )}
      style={{
        left: node.x,
        top: node.y,
        width: node.width,
        minHeight: node.height,
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {getNodeIcon()}
          <span className="text-sm font-medium">{node.label || "Untitled"}</span>
        </div>
        {isSelected && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>

      {node.metadata && (
        <div className="mt-2 space-y-1 text-xs opacity-75">
          {node.metadata.owner && <div>Owner: {node.metadata.owner}</div>}
          {node.metadata.priority && <div>Priority: {node.metadata.priority}</div>}
          {node.metadata.dueDate && <div>Due: {new Date(node.metadata.dueDate).toLocaleDateString()}</div>}
        </div>
      )}
    </div>
  )
}
