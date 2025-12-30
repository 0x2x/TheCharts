"use client"

import type React from "react"

import { useRef, useState, useEffect } from "react"
import { FlowNodeComponent } from "./flow-node"
import { useFlowStore } from "@/lib/flow-store"
import type { JSX } from "react/jsx-runtime" // Declare JSX to fix the lint error

interface CanvasProps {
  onNodeSelect: (nodeId: string | null) => void
  selectedNodeId: string | null
}

export function Canvas({ onNodeSelect, selectedNodeId }: CanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPanPosition, setLastPanPosition] = useState({ x: 0, y: 0 })

  const currentChart = useFlowStore((state) => state.getCurrentChart())
  const updateNode = useFlowStore((state) => state.updateNode)
  const deleteNode = useFlowStore((state) => state.deleteNode)
  const nodes = currentChart?.nodes || []

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY * -0.001
    const newScale = Math.min(Math.max(0.1, scale + delta), 3)
    setScale(newScale)
  }

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    const node = nodes.find((n) => n.id === nodeId)
    if (!node) return

    setIsDragging(true)
    setDraggedNodeId(nodeId)
    setOffset({
      x: e.clientX - node.x,
      y: e.clientY - node.y,
    })
    onNodeSelect(nodeId)
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 && e.target === canvasRef.current) {
      setIsPanning(true)
      setLastPanPosition({ x: e.clientX, y: e.clientY })
      onNodeSelect(null)
    }
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && draggedNodeId) {
        const newX = (e.clientX - offset.x - pan.x) / scale
        const newY = (e.clientY - offset.y - pan.y) / scale

        updateNode(draggedNodeId, {
          x: Math.max(0, newX),
          y: Math.max(0, newY),
        })
      } else if (isPanning) {
        const deltaX = e.clientX - lastPanPosition.x
        const deltaY = e.clientY - lastPanPosition.y
        setPan((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }))
        setLastPanPosition({ x: e.clientX, y: e.clientY })
      }
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      setDraggedNodeId(null)
      setIsPanning(false)
    }

    if (isDragging || isPanning) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, draggedNodeId, isPanning, offset, scale, pan, lastPanPosition, updateNode])

  const renderConnections = () => {
    const svgLines: JSX.Element[] = []

    nodes.forEach((node) => {
      node.connections.forEach((toId) => {
        const toNode = nodes.find((n) => n.id === toId)
        if (!toNode) return

        const fromX = (node.x + node.width / 2) * scale + pan.x
        const fromY = (node.y + node.height / 2) * scale + pan.y
        const toX = (toNode.x + toNode.width / 2) * scale + pan.x
        const toY = (toNode.y + toNode.height / 2) * scale + pan.y

        svgLines.push(
          <g key={`${node.id}-${toId}`}>
            <line
              x1={fromX}
              y1={fromY}
              x2={toX}
              y2={toY}
              stroke="currentColor"
              strokeWidth="2"
              className="text-primary/50"
              markerEnd="url(#arrowhead)"
            />
          </g>,
        )
      })
    })

    return (
      <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 0 }}>
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
            className="text-primary/50"
          >
            <polygon points="0 0, 10 3, 0 6" fill="currentColor" />
          </marker>
        </defs>
        {svgLines}
      </svg>
    )
  }

  return (
    <div
      ref={canvasRef}
      className="relative h-full w-full overflow-hidden bg-background"
      onWheel={handleWheel}
      onMouseDown={handleCanvasMouseDown}
      style={{
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)`,
        backgroundSize: `${20 * scale}px ${20 * scale}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
        cursor: isPanning ? "grabbing" : "default",
      }}
    >
      {renderConnections()}

      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: "0 0",
        }}
      >
        {nodes.map((node) => (
          <div key={node.id} onMouseDown={(e) => handleMouseDown(e, node.id)}>
            <FlowNodeComponent
              node={node}
              isSelected={selectedNodeId === node.id}
              onSelect={() => onNodeSelect(node.id)}
              onUpdate={(updates) => updateNode(node.id, updates)}
              onDelete={() => deleteNode(node.id)}
              scale={scale}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
