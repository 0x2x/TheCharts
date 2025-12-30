"use client"

import type { WorkflowCard } from "@/lib/types"
import { WorkflowCardComponent } from "./workflow-card"
import { Button } from "./ui/button"
import { Plus, Trash2 } from "lucide-react"
import { useState } from "react"
import { Input } from "./ui/input"

interface WorkflowColumnProps {
  title: string
  cards: WorkflowCard[]
  onAddCard: (content: string) => void
  onDeleteCard: (id: string) => void
  onConvertToNode: (id: string) => void
  onDeleteColumn: () => void
}

export function WorkflowColumn({
  title,
  cards,
  onAddCard,
  onDeleteCard,
  onConvertToNode,
  onDeleteColumn,
}: WorkflowColumnProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newCardContent, setNewCardContent] = useState("")

  const handleAdd = () => {
    if (newCardContent.trim()) {
      onAddCard(newCardContent)
      setNewCardContent("")
      setIsAdding(false)
    }
  }

  return (
    <div className="flex min-w-80 flex-col rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h3 className="font-semibold text-foreground">{title}</h3>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{cards.length}</span>
          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={onDeleteColumn}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-3 p-4">
        {cards.map((card) => (
          <WorkflowCardComponent
            key={card.id}
            card={card}
            onDelete={() => onDeleteCard(card.id)}
            onConvertToNode={() => onConvertToNode(card.id)}
          />
        ))}

        {isAdding ? (
          <div className="space-y-2">
            <Input
              placeholder="Enter card content..."
              value={newCardContent}
              onChange={(e) => setNewCardContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd()
                if (e.key === "Escape") setIsAdding(false)
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd}>
                Add
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="ghost" className="w-full justify-start gap-2" onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4" />
            Add card
          </Button>
        )}
      </div>
    </div>
  )
}
