"use client"

import { useFlowStore } from "@/lib/flow-store"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Separator } from "./ui/separator"
import { Button } from "./ui/button"
import { Calendar } from "./ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover"
import { CalendarIcon, Link2 } from "lucide-react"
import { format } from "date-fns"
import { useState } from "react"
import type { FlowNode } from "@/lib/types"

interface PropertiesPanelProps {
  selectedNodeId: string | null
}

export function PropertiesPanel({ selectedNodeId }: PropertiesPanelProps) {
  const currentChart = useFlowStore((state) => state.getCurrentChart())
  const updateNode = useFlowStore((state) => state.updateNode)
  const connectNodes = useFlowStore((state) => state.connectNodes)
  const disconnectNodes = useFlowStore((state) => state.disconnectNodes)

  const [connectionTarget, setConnectionTarget] = useState("")

  const selectedNode = currentChart?.nodes.find((n) => n.id === selectedNodeId)
  const otherNodes = currentChart?.nodes.filter((n) => n.id !== selectedNodeId) || []

  if (!selectedNode) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
        Select a node to edit its properties
      </div>
    )
  }

  const handleConnect = () => {
    if (connectionTarget && selectedNodeId) {
      connectNodes(selectedNodeId, connectionTarget)
      setConnectionTarget("")
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h3 className="text-lg font-semibold">Node Properties</h3>
        <p className="text-sm text-muted-foreground">Edit the selected node</p>
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="label">Label</Label>
          <Input
            id="label"
            value={selectedNode.label}
            onChange={(e) => updateNode(selectedNodeId!, { label: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={selectedNode.type}
            onValueChange={(value) => updateNode(selectedNodeId!, { type: value as FlowNode["type"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="start">Start</SelectItem>
              <SelectItem value="process">Process</SelectItem>
              <SelectItem value="decision">Decision</SelectItem>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
              <SelectItem value="end">End</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label htmlFor="owner">Owner</Label>
          <Input
            id="owner"
            value={selectedNode.metadata?.owner || ""}
            onChange={(e) =>
              updateNode(selectedNodeId!, {
                metadata: { ...selectedNode.metadata, owner: e.target.value },
              })
            }
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={selectedNode.metadata?.priority || "medium"}
            onValueChange={(value) =>
              updateNode(selectedNodeId!, {
                metadata: { ...selectedNode.metadata, priority: value as any },
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={selectedNode.metadata?.status || "pending"}
            onValueChange={(value) =>
              updateNode(selectedNodeId!, {
                metadata: { ...selectedNode.metadata, status: value as any },
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Due Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal bg-transparent">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedNode.metadata?.dueDate
                  ? format(new Date(selectedNode.metadata.dueDate), "PPP")
                  : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={selectedNode.metadata?.dueDate ? new Date(selectedNode.metadata.dueDate) : undefined}
                onSelect={(date) =>
                  updateNode(selectedNodeId!, {
                    metadata: { ...selectedNode.metadata, dueDate: date?.toISOString() },
                  })
                }
              />
            </PopoverContent>
          </Popover>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label>Connections</Label>
          <div className="space-y-2">
            {selectedNode.connections.map((connId) => {
              const connNode = currentChart?.nodes.find((n) => n.id === connId)
              return (
                <div
                  key={connId}
                  className="flex items-center justify-between rounded-md border border-border bg-muted/50 px-3 py-2 text-sm"
                >
                  <span>{connNode?.label || "Unknown"}</span>
                  <Button size="sm" variant="ghost" onClick={() => disconnectNodes(selectedNodeId!, connId)}>
                    Remove
                  </Button>
                </div>
              )
            })}
          </div>

          <div className="flex gap-2">
            <Select value={connectionTarget} onValueChange={setConnectionTarget}>
              <SelectTrigger>
                <SelectValue placeholder="Select node" />
              </SelectTrigger>
              <SelectContent>
                {otherNodes.map((node) => (
                  <SelectItem key={node.id} value={node.id}>
                    {node.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="icon" onClick={handleConnect} disabled={!connectionTarget}>
              <Link2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
