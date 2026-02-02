"use client"

import React, { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Network,
  Sparkles,
  Plus,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react"
import api from "@/lib/api-client"

interface MindMapNode {
  id: string
  label: string
  x: number
  y: number
  color: string
  children: string[]
  parent?: string
}

// API response structure (hierarchical)
interface HierarchicalNode {
  id: string
  label: string
  children?: HierarchicalNode[]
}

interface MindMap {
  _id?: string
  id?: string
  topic: string
  title?: string
  description?: string
  nodes?: MindMapNode[]
  data?: HierarchicalNode // Hierarchical data from API
  createdAt?: string
}

// Convert hierarchical data to flat positioned nodes
function convertToPositionedNodes(data: HierarchicalNode, centerX = 400, centerY = 275): MindMapNode[] {
  const nodes: MindMapNode[] = []
  const colors = ["bg-primary", "bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]

  function processNode(
    node: HierarchicalNode,
    x: number,
    y: number,
    level: number,
    parentId?: string,
    angleStart = 0,
    angleEnd = 2 * Math.PI
  ) {
    const color = colors[Math.min(level, colors.length - 1)]
    const childIds = node.children?.map(c => c.id) || []

    nodes.push({
      id: node.id,
      label: node.label,
      x,
      y,
      color,
      children: childIds,
      parent: parentId
    })

    if (node.children && node.children.length > 0) {
      const radius = 120 + level * 60 // Increase radius for each level
      const angleStep = (angleEnd - angleStart) / node.children.length

      node.children.forEach((child, index) => {
        const angle = angleStart + angleStep * (index + 0.5)
        const childX = x + Math.cos(angle) * radius
        const childY = y + Math.sin(angle) * radius

        // Give each child a portion of the angle for its own children
        const childAngleStart = angle - angleStep / 2
        const childAngleEnd = angle + angleStep / 2

        processNode(child, childX, childY, level + 1, node.id, childAngleStart, childAngleEnd)
      })
    }
  }

  processNode(data, centerX, centerY, 0)
  return nodes
}

export default function MindMapPage() {
  const [mindMaps, setMindMaps] = useState<MindMap[]>([])
  const [selectedMap, setSelectedMap] = useState<MindMap | null>(null)
  const [zoom, setZoom] = useState(1)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTopic, setNewTopic] = useState("")
  const [newContext, setNewContext] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadMindMaps()
  }, [])

  const loadMindMaps = async () => {
    setIsLoading(true)
    try {
      const response: any = await api.mindmap.getAll()
      const maps = response?.data?.mindmaps || response?.mindmaps || (Array.isArray(response) ? response : [])
      setMindMaps(maps)
    } catch (error) {
      console.error("Failed to load mind maps:", error)
      setMindMaps([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateMap = async () => {
    if (!newTopic.trim()) return
    setIsGenerating(true)
    try {
      const response: any = await api.mindmap.generate({
        topic: newTopic.trim(),
        context: newContext.trim() || undefined,
      })
      const newMap = response?.data?.mindmap || response?.mindmap || response
      console.log("Generated mind map:", newMap)

      // Reload to get the saved map
      await loadMindMaps()
      setShowCreateModal(false)
      setNewTopic("")
      setNewContext("")

      // If map was returned, select it
      if (newMap && (newMap._id || newMap.id)) {
        setSelectedMap(newMap)
      }
    } catch (error: any) {
      console.error("Failed to generate mind map:", error)
      alert(error?.message || "Failed to generate mind map. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDeleteMap = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!confirm("Delete this mind map?")) return
    try {
      await api.mindmap.delete(id)
      setMindMaps(prev => prev.filter(m => (m._id || m.id) !== id))
      if (selectedMap && (selectedMap._id || selectedMap.id) === id) {
        setSelectedMap(null)
      }
    } catch (error) {
      console.error("Failed to delete mind map:", error)
    }
  }

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 2))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5))
  const handleResetZoom = () => setZoom(1)

  const renderConnections = useCallback((nodes: MindMapNode[]): React.ReactElement[] => {
    const connections: React.ReactElement[] = []

    nodes.forEach((node) => {
      if (node.parent) {
        const parentNode = nodes.find((n) => n.id === node.parent)
        if (parentNode) {
          connections.push(
            <line
              key={`${parentNode.id}-${node.id}`}
              x1={parentNode.x}
              y1={parentNode.y}
              x2={node.x}
              y2={node.y}
              stroke="currentColor"
              strokeWidth="2"
              className="text-border"
              strokeOpacity="0.5"
            />
          )
        }
      }
    })

    return connections
  }, [])

  // Convert hierarchical data or pre-positioned nodes for display
  const getDisplayNodes = (map: MindMap): MindMapNode[] => {
    // If we already have positioned nodes, use them
    if (map.nodes && map.nodes.length > 0) {
      return map.nodes
    }

    // If we have hierarchical data from the API, convert it
    if (map.data) {
      return convertToPositionedNodes(map.data)
    }

    // Fallback: create a single node with the topic
    return [
      { id: "1", label: map.topic || map.title || "Mind Map", x: 400, y: 275, color: "bg-primary", children: [] }
    ]
  }

  if (selectedMap) {
    const displayNodes = getDisplayNodes(selectedMap)

    return (
      <div className="h-[calc(100vh-8rem)] flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 flex items-center justify-between"
        >
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedMap(null)}
              className="mb-2 -ml-2"
            >
              <Network className="h-4 w-4 mr-2" />
              Back to Mind Maps
            </Button>
            <h1 className="text-2xl font-semibold">{selectedMap.topic || selectedMap.title}</h1>
            <p className="text-sm text-muted-foreground">{selectedMap.description || "AI-generated mind map"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Badge variant="secondary" className="px-3">
              {Math.round(zoom * 100)}%
            </Badge>
            <Button variant="outline" size="icon" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleResetZoom}>
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>

        {/* Mind Map Canvas */}
        <Card className="flex-1 border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
          <CardContent className="h-full p-0 relative">
            <div
              className="w-full h-full overflow-auto"
              style={{
                backgroundImage: `radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)`,
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
              }}
            >
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 800 550"
                className="min-w-full min-h-full"
                style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
              >
                {/* Connections */}
                {renderConnections(displayNodes)}

                {/* Nodes */}
                {displayNodes.map((node, index) => (
                  <motion.g
                    key={node.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.children.length > 0 ? 50 : 35}
                      className={`${node.color} fill-current opacity-20`}
                    />
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.children.length > 0 ? 45 : 30}
                      className={`${node.color} fill-current opacity-90`}
                    />
                    <text
                      x={node.x}
                      y={node.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-primary-foreground text-xs font-medium"
                      style={{ fontSize: node.children.length > 0 ? "11px" : "9px" }}
                    >
                      {node.label.length > 12
                        ? node.label.substring(0, 10) + "..."
                        : node.label}
                    </text>
                  </motion.g>
                ))}
              </svg>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex items-center gap-4 bg-background/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-border">
              <div className="flex items-center gap-2 text-xs">
                <div className="h-3 w-3 rounded-full bg-primary" />
                <span>Main Topic</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="h-3 w-3 rounded-full bg-accent" />
                <span>Category</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="h-3 w-3 rounded-full bg-chart-5" />
                <span>Detail</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-chart-5/10 flex items-center justify-center">
              <Network className="h-5 w-5 text-chart-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Mind Maps</h1>
              <p className="text-sm text-muted-foreground">Visualize complex topics with AI</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadMindMaps} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={() => setShowCreateModal(true)} className="gap-2">
              <Sparkles className="h-4 w-4" />
              Generate Mind Map
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="w-[450px] border-border/50 bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Generate Mind Map
                  </CardTitle>
                  <CardDescription>
                    Enter a topic and let AI create a visual mind map
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Topic *</Label>
                    <Input
                      placeholder="e.g., The Solar System, Cell Division, French Revolution..."
                      value={newTopic}
                      onChange={(e) => setNewTopic(e.target.value)}
                      className="h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Additional Context (optional)</Label>
                    <Textarea
                      placeholder="Add any specific details or focus areas..."
                      value={newContext}
                      onChange={(e) => setNewContext(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => setShowCreateModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 gap-2"
                      onClick={handleGenerateMap}
                      disabled={!newTopic.trim() || isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Generate
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && mindMaps.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Network className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-medium mb-2">No mind maps yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Generate your first AI-powered mind map to visualize complex topics
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Your First Mind Map
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Mind Maps Grid */}
      {!isLoading && mindMaps.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mindMaps.map((map, index) => {
            const mapId = map._id || map.id || `map-${index}`
            const displayNodes = getDisplayNodes(map)

            return (
              <motion.div
                key={mapId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className="border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group overflow-hidden"
                  onClick={() => setSelectedMap(map)}
                >
                  {/* Mini Preview */}
                  <div className="h-32 bg-muted/30 relative overflow-hidden">
                    <svg width="100%" height="100%" viewBox="0 0 400 150" className="opacity-60">
                      {displayNodes.slice(0, 5).map((node) => (
                        <circle
                          key={node.id}
                          cx={(node.x / 800) * 400}
                          cy={(node.y / 550) * 150}
                          r={node.children.length > 0 ? 15 : 10}
                          className={`${node.color} fill-current`}
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{map.topic || map.title}</h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDeleteMap(mapId, e)}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {map.description || "AI-generated mind map"}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{displayNodes.length} nodes</span>
                      <span>{map.createdAt ? new Date(map.createdAt).toLocaleDateString() : "Recently"}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}

          {/* Create New Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: mindMaps.length * 0.1 }}
          >
            <Card
              className="border-dashed border-2 border-border/50 bg-transparent hover:bg-muted/30 transition-colors cursor-pointer h-full min-h-[280px]"
              onClick={() => setShowCreateModal(true)}
            >
              <CardContent className="h-full flex flex-col items-center justify-center p-6 text-center">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mb-4">
                  <Plus className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="font-medium">Create New Mind Map</p>
                <p className="text-sm text-muted-foreground">Generate with AI</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  )
}
