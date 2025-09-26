'use client'

import { useRef, useState, useEffect } from 'react'
import { Stage, Layer, Line } from 'react-konva'
import { Line as LineType } from '@/types/game'
import { Palette, Eraser, RefreshCw, Download } from 'lucide-react'
import Konva from 'konva'

interface DrawingCanvasProps {
  width?: number
  height?: number
  readOnly?: boolean
  initialLines?: LineType[]
  onDrawingChange?: (lines: LineType[]) => void
  onExport?: (dataUrl: string) => void
}

const colors = [
  '#000000', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500',
  '#800080', '#FFC0CB', '#A52A2A', '#808080'
]

const brushSizes = [2, 4, 6, 8, 10, 15]

export default function DrawingCanvas({
  width = 600,
  height = 400,
  readOnly = false,
  initialLines = [],
  onDrawingChange,
  onExport
}: DrawingCanvasProps) {
  const [lines, setLines] = useState<LineType[]>(initialLines)
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentColor, setCurrentColor] = useState('#000000')
  const [currentTool, setCurrentTool] = useState<'pen' | 'eraser'>('pen')
  const [brushSize, setBrushSize] = useState(4)
  const stageRef = useRef<Konva.Stage>(null)

  useEffect(() => {
    if (onDrawingChange) {
      onDrawingChange(lines)
    }
  }, [lines, onDrawingChange])

  const handleMouseDown = (e: any) => {
    if (readOnly) return

    setIsDrawing(true)
    const pos = e.target.getStage().getPointerPosition()
    setLines([
      ...lines,
      {
        points: [pos.x, pos.y],
        color: currentTool === 'eraser' ? '#FFFFFF' : currentColor,
        strokeWidth: currentTool === 'eraser' ? brushSize * 2 : brushSize,
        tool: currentTool
      }
    ])
  }

  const handleMouseMove = (e: any) => {
    if (!isDrawing || readOnly) return

    const stage = e.target.getStage()
    const point = stage.getPointerPosition()
    const lastLine = lines[lines.length - 1]

    lastLine.points = lastLine.points.concat([point.x, point.y])

    setLines([...lines.slice(0, lines.length - 1), lastLine])
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
  }

  const handleClear = () => {
    setLines([])
  }

  const handleExport = () => {
    if (stageRef.current && onExport) {
      const dataURL = stageRef.current.toDataURL({
        pixelRatio: 2
      })
      onExport(dataURL)
    }
  }

  return (
    <div className="space-y-4">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-lg shadow">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentTool('pen')}
              className={`p-2 rounded ${currentTool === 'pen' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              <Palette className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentTool('eraser')}
              className={`p-2 rounded ${currentTool === 'eraser' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              <Eraser className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            {colors.map(color => (
              <button
                key={color}
                onClick={() => setCurrentColor(color)}
                className={`w-8 h-8 rounded border-2 ${
                  currentColor === color && currentTool === 'pen'
                    ? 'border-gray-800'
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Size:</span>
            <select
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="px-2 py-1 border rounded"
            >
              {brushSizes.map(size => (
                <option key={size} value={size}>{size}px</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleClear}
            className="flex items-center gap-1 px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            <RefreshCw className="w-4 h-4" />
            Clear
          </button>

          {onExport && (
            <button
              onClick={handleExport}
              className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
            >
              <Download className="w-4 h-4" />
              Save
            </button>
          )}
        </div>
      )}

      <div className="border-4 border-gray-300 rounded-lg overflow-hidden bg-white">
        <Stage
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
          ref={stageRef}
        >
          <Layer>
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line.points}
                stroke={line.color}
                strokeWidth={line.strokeWidth}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
                globalCompositeOperation={
                  line.tool === 'eraser' ? 'destination-out' : 'source-over'
                }
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  )
}