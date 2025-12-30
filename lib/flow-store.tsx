import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { FlowChart, FlowNode, WorkflowCard } from "./types"

interface FlowStore {
  charts: FlowChart[]
  currentChartId: string | null
  workflowCards: WorkflowCard[]
  workflowColumns: string[]

  // Chart operations
  addChart: (chart: FlowChart) => void
  deleteChart: (id: string) => void
  getCurrentChart: () => FlowChart | undefined
  setCurrentChart: (id: string) => void

  // Node operations
  addNode: (node: FlowNode) => void
  updateNode: (id: string, updates: Partial<FlowNode>) => void
  deleteNode: (id: string) => void
  connectNodes: (fromId: string, toId: string) => void
  disconnectNodes: (fromId: string, toId: string) => void

  // Workflow operations
  addWorkflowCard: (card: WorkflowCard) => void
  deleteWorkflowCard: (id: string) => void
  addColumn: (name: string) => void
  removeColumn: (name: string) => void

  // Import/Export
  exportChart: (id: string, format: "json" | "xml" | "uml") => string
  importChart: (data: string, format: "json" | "xml" | "uml") => void

  // Sharing
  generateShareLink: (chartId: string, permission: "view" | "edit") => string
  sharedCharts: Record<string, { chartId: string; permission: "view" | "edit" }>
}

export const useFlowStore = create<FlowStore>()(
  persist(
    (set, get) => ({
      charts: [],
      currentChartId: null,
      workflowCards: [],
      workflowColumns: ["Backlog", "Bug", "Working On", "Fixed"],

      addChart: (chart) => {
        set((state) => ({
          charts: [...state.charts, chart],
          currentChartId: chart.id,
        }))
      },

      deleteChart: (id) => {
        set((state) => ({
          charts: state.charts.filter((c) => c.id !== id),
          currentChartId: state.currentChartId === id ? null : state.currentChartId,
        }))
      },

      getCurrentChart: () => {
        const { charts, currentChartId } = get()
        return charts.find((c) => c.id === currentChartId)
      },

      setCurrentChart: (id) => {
        set({ currentChartId: id })
      },

      addNode: (node) => {
        set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === state.currentChartId ? { ...chart, nodes: [...chart.nodes, node] } : chart,
          ),
        }))
      },

      updateNode: (id, updates) => {
        set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === state.currentChartId
              ? {
                  ...chart,
                  nodes: chart.nodes.map((node) => (node.id === id ? { ...node, ...updates } : node)),
                }
              : chart,
          ),
        }))
      },

      deleteNode: (id) => {
        set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === state.currentChartId
              ? {
                  ...chart,
                  nodes: chart.nodes.filter((node) => node.id !== id),
                }
              : chart,
          ),
        }))
      },

      connectNodes: (fromId, toId) => {
        set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === state.currentChartId
              ? {
                  ...chart,
                  nodes: chart.nodes.map((node) =>
                    node.id === fromId && !node.connections.includes(toId)
                      ? { ...node, connections: [...node.connections, toId] }
                      : node,
                  ),
                }
              : chart,
          ),
        }))
      },

      disconnectNodes: (fromId, toId) => {
        set((state) => ({
          charts: state.charts.map((chart) =>
            chart.id === state.currentChartId
              ? {
                  ...chart,
                  nodes: chart.nodes.map((node) =>
                    node.id === fromId ? { ...node, connections: node.connections.filter((id) => id !== toId) } : node,
                  ),
                }
              : chart,
          ),
        }))
      },

      addWorkflowCard: (card) => {
        set((state) => ({
          workflowCards: [...state.workflowCards, card],
        }))
      },

      deleteWorkflowCard: (id) => {
        set((state) => ({
          workflowCards: state.workflowCards.filter((c) => c.id !== id),
        }))
      },

      addColumn: (name) => {
        set((state) => ({
          workflowColumns: [...state.workflowColumns, name],
        }))
      },

      removeColumn: (name) => {
        set((state) => ({
          workflowColumns: state.workflowColumns.filter((c) => c !== name),
          workflowCards: state.workflowCards.filter((card) => card.column !== name),
        }))
      },

      exportChart: (id, format) => {
        const chart = get().charts.find((c) => c.id === id)
        if (!chart) return ""

        switch (format) {
          case "json":
            return JSON.stringify(chart, null, 2)

          case "xml":
            let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<flowchart>\n'
            xml += `  <name>${chart.name}</name>\n`
            xml += "  <nodes>\n"
            chart.nodes.forEach((node) => {
              xml += `    <node id="${node.id}" type="${node.type}">\n`
              xml += `      <label>${node.label}</label>\n`
              xml += `      <position x="${node.x}" y="${node.y}" />\n`
              xml += `      <size width="${node.width}" height="${node.height}" />\n`
              if (node.connections.length > 0) {
                xml += "      <connections>\n"
                node.connections.forEach((conn) => {
                  xml += `        <to>${conn}</to>\n`
                })
                xml += "      </connections>\n"
              }
              xml += "    </node>\n"
            })
            xml += "  </nodes>\n"
            xml += "</flowchart>"
            return xml

          case "uml":
            let uml = "@startuml\n"
            chart.nodes.forEach((node) => {
              const label = node.label.replace(/\s+/g, "_")
              if (node.type === "start") {
                uml += `(*) --> "${label}"\n`
              } else if (node.type === "end") {
                uml += `"${label}" --> (*)\n`
              } else if (node.type === "decision") {
                uml += `if "${label}" then\n`
              } else {
                uml += `:"${label}";\n`
              }

              node.connections.forEach((toId) => {
                const toNode = chart.nodes.find((n) => n.id === toId)
                if (toNode) {
                  uml += `"${label}" --> "${toNode.label.replace(/\s+/g, "_")}"\n`
                }
              })
            })
            uml += "@enduml"
            return uml

          default:
            return ""
        }
      },

      importChart: (data, format) => {
        try {
          if (format === "json") {
            const chart = JSON.parse(data) as FlowChart
            set((state) => ({
              charts: [...state.charts, chart],
              currentChartId: chart.id,
            }))
          }
          // XML and UML parsing would be more complex, simplified for demo
        } catch (error) {
          console.error("Failed to import chart:", error)
        }
      },

      generateShareLink: (chartId, permission) => {
        const shareId = btoa(`${chartId}-${permission}-${Date.now()}`)
        const link = `${typeof window !== "undefined" ? window.location.origin : ""}/share/${shareId}`

        set((state) => ({
          sharedCharts: {
            ...state.sharedCharts,
            [shareId]: { chartId, permission },
          },
        }))

        return link
      },

      sharedCharts: {},
    }),
    {
      name: "flowchart-storage",
    },
  ),
)
