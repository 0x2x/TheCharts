export type NodeType = "start" | "end" | "process" | "decision" | "text" | "custom"

export type NodeStatus = "pending" | "in-progress" | "completed" | "blocked"

export interface NodeMetadata {
  startDate?: string
  dueDate?: string
  priority?: "low" | "medium" | "high"
  owner?: string
  status?: NodeStatus
  tags?: string[]
}

export interface FlowNode {
  id: string
  type: NodeType
  x: number
  y: number
  width: number
  height: number
  label: string
  metadata?: NodeMetadata
  connections: string[]
}

export interface FlowChart {
  id: string
  name: string
  nodes: FlowNode[]
  createdAt: string
  updatedAt: string
}

export interface Connection {
  from: string
  to: string
}

export interface WorkflowCard {
  id: string
  content: string
  column: string
  nodeId?: string
  createdAt: string
}
