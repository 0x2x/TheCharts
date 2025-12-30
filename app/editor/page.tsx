"use client"

import { useEffect, useState } from "react"
import { Canvas } from "@/components/canvas"
import { NodeToolbar } from "@/components/node-toolbar"
import { PropertiesPanel } from "@/components/properties-panel"
import { ShareDialog } from "@/components/share-dialog"
import { useFlowStore } from "@/lib/flow-store"
import { Button } from "@/components/ui/button"
import { GitBranch, Download, Upload, Share2, Undo2, Redo2, Calendar } from "lucide-react"
import Link from "next/link"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

export default function EditorPage() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [shareLink, setShareLink] = useState("")

  const charts = useFlowStore((state) => state.charts)
  const currentChartId = useFlowStore((state) => state.currentChartId)
  const addChart = useFlowStore((state) => state.addChart)
  const exportChart = useFlowStore((state) => state.exportChart)
  const importChart = useFlowStore((state) => state.importChart)
  const generateShareLink = useFlowStore((state) => state.generateShareLink)

  useEffect(() => {
    setMounted(true)
    if (charts.length === 0) {
      addChart({
        id: `chart-${Date.now()}`,
        name: "My Flow Chart",
        nodes: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }
  }, [])

  if (!mounted) {
    return null
  }

  const handleExport = (format: "json" | "xml" | "uml") => {
    if (!currentChartId) return
    const data = exportChart(currentChartId, format)
    const blob = new Blob([data], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `flowchart.${format}`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported as ${format.toUpperCase()}`)
  }

  const handleImport = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json,.xml,.uml"
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (e) => {
        const data = e.target?.result as string
        const format = file.name.endsWith(".xml") ? "xml" : file.name.endsWith(".uml") ? "uml" : "json"
        importChart(data, format)
        toast.success("Flow chart imported successfully")
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleShareClick = () => {
    setShareDialogOpen(true)
  }

  const handleGenerateLink = (permission: "view" | "edit") => {
    if (!currentChartId) return
    const link = generateShareLink(currentChartId, permission)
    setShareLink(link)
    toast.success("Share link generated!")
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <GitBranch className="h-4 w-4" />
              FlowChart Builder
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" disabled>
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" disabled>
            <Redo2 className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport("json")}>Export as JSON</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("xml")}>Export as XML</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("uml")}>Export as UML</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="sm" className="gap-2" onClick={handleImport}>
            <Upload className="h-4 w-4" />
            Import
          </Button>

          <Button variant="ghost" size="sm" className="gap-2" onClick={handleShareClick}>
            <Share2 className="h-4 w-4" />
            Share
          </Button>

          <Link href="/editor/timeline">
            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
              <Calendar className="h-4 w-4" />
              Timeline
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Editor */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Tools */}
        <aside className="w-64 border-r border-border bg-card p-4">
          <NodeToolbar />
        </aside>

        {/* Canvas */}
        <main className="flex-1">
          <Canvas onNodeSelect={setSelectedNodeId} selectedNodeId={selectedNodeId} />
        </main>

        {/* Right Sidebar - Properties */}
        <aside className="w-80 border-l border-border bg-card">
          <PropertiesPanel selectedNodeId={selectedNodeId} />
        </aside>
      </div>

      <ShareDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        shareLink={shareLink}
        onGenerateLink={handleGenerateLink}
      />
    </div>
  )
}
