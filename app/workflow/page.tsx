"use client"

import { useEffect, useState } from "react"
import { useFlowStore } from "@/lib/flow-store"
import { Button } from "@/components/ui/button"
import { Kanban, ChevronLeft, Plus } from "lucide-react"
import Link from "next/link"
import { WorkflowColumn } from "@/components/workflow-column"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import type { FlowNode } from "@/lib/types"

export default function WorkflowPage() {
  const [mounted, setMounted] = useState(false)
  const [newColumnName, setNewColumnName] = useState("")

  const workflowCards = useFlowStore((state) => state.workflowCards)
  const workflowColumns = useFlowStore((state) => state.workflowColumns)
  const addWorkflowCard = useFlowStore((state) => state.addWorkflowCard)
  const deleteWorkflowCard = useFlowStore((state) => state.deleteWorkflowCard)
  const addColumn = useFlowStore((state) => state.addColumn)
  const removeColumn = useFlowStore((state) => state.removeColumn)
  const addNode = useFlowStore((state) => state.addNode)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const handleAddColumn = () => {
    if (newColumnName.trim()) {
      addColumn(newColumnName)
      setNewColumnName("")
    }
  }

  const handleConvertToNode = (cardId: string) => {
    const card = workflowCards.find((c) => c.id === cardId)
    if (!card) return

    const newNode: FlowNode = {
      id: `node-${Date.now()}`,
      type: "process",
      x: 100,
      y: 100,
      width: 180,
      height: 80,
      label: card.content,
      connections: [],
      metadata: {
        status: card.column === "Fixed" ? "completed" : card.column === "Working On" ? "in-progress" : "pending",
        priority: "medium",
      },
    }

    addNode(newNode)
    deleteWorkflowCard(cardId)
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ChevronLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Kanban className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Workflow Board</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Column
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Column</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Column name..."
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddColumn()
                  }}
                />
                <Button onClick={handleAddColumn} className="w-full">
                  Add Column
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Link href="/editor">
            <Button size="sm" className="gap-2">
              Go to Editor
            </Button>
          </Link>
        </div>
      </header>

      {/* Workflow Board */}
      <main className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4">
          {workflowColumns.map((column) => (
            <WorkflowColumn
              key={column}
              title={column}
              cards={workflowCards.filter((card) => card.column === column)}
              onAddCard={(content) =>
                addWorkflowCard({
                  id: `card-${Date.now()}`,
                  content,
                  column,
                  createdAt: new Date().toISOString(),
                })
              }
              onDeleteCard={deleteWorkflowCard}
              onConvertToNode={handleConvertToNode}
              onDeleteColumn={() => removeColumn(column)}
            />
          ))}
        </div>
      </main>
    </div>
  )
}
