"use client"

import { Button } from "./ui/button"
import { Circle, Diamond, Square, Type, Hexagon } from "lucide-react"
import { useFlowStore } from "@/lib/flow-store"
import type { NodeType, FlowNode } from "@/lib/types"
import { Separator } from "./ui/separator"

export function NodeToolbar() {
  const addNode = useFlowStore((state) => state.addNode)

  const createNode = (type: NodeType) => {
    const newNode: FlowNode = {
      id: `node-${Date.now()}`,
      type,
      x: 100,
      y: 100,
      width: 180,
      height: 80,
      label: `New ${type} node`,
      connections: [],
      metadata: {
        status: "pending",
        priority: "medium",
      },
    }
    addNode(newNode)
  }

  const nodeTypes: { type: NodeType; icon: typeof Circle; label: string }[] = [
    { type: "start", icon: Circle, label: "Start" },
    { type: "process", icon: Square, label: "Process" },
    { type: "decision", icon: Diamond, label: "Decision" },
    { type: "text", icon: Type, label: "Text" },
    { type: "custom", icon: Hexagon, label: "Custom" },
    { type: "end", icon: Circle, label: "End" },
  ]

  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm font-medium text-muted-foreground">Add Nodes</div>
      <Separator />
      {nodeTypes.map(({ type, icon: Icon, label }) => (
        <Button key={type} variant="ghost" className="justify-start gap-2" onClick={() => createNode(type)}>
          <Icon className="h-4 w-4" />
          {label}
        </Button>
      ))}
    </div>
  )
}
