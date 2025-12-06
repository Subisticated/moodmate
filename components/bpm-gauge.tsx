"use client"

import { Card } from "@/components/ui/card"
import { Heart, TrendingUp } from "lucide-react"
import { useBLEStore } from "@/lib/ble-store"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

export function BPMGauge() {
  const currentVitals = useBLEStore((state) => state.currentVitals)
  const vitalsHistory = useBLEStore((state) => state.vitalsHistory)
  const isConnected = useBLEStore((state) => state.isConnected)

  const bpm = currentVitals?.bpm || 0
  const maxBPM = 180
  const percentage = (bpm / maxBPM) * 100

  const getColorInfo = (value: number) => {
    if (value < 60)
      return { text: "text-primary", bg: "from-primary/10 to-primary/5", border: "border-primary/20", trend: "↓ Calm" }
    if (value < 100)
      return { text: "text-accent", bg: "from-accent/10 to-accent/5", border: "border-accent/20", trend: "→ Normal" }
    if (value < 130)
      return {
        text: "text-secondary",
        bg: "from-secondary/10 to-secondary/5",
        border: "border-secondary/20",
        trend: "↑ Elevated",
      }
    return {
      text: "text-destructive",
      bg: "from-destructive/10 to-destructive/5",
      border: "border-destructive/20",
      trend: "↑↑ High",
    }
  }

  const colorInfo = getColorInfo(bpm)

  const bpmData = vitalsHistory.map((v) => ({
    time: new Date(v.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    bpm: v.bpm,
  }))

  return (
    <Card className={`p-6 glass-effect card-depth bg-gradient-to-br ${colorInfo.bg} border ${colorInfo.border}`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <Heart className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Heart Rate</p>
            <p className="text-xs text-muted-foreground">{colorInfo.trend}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isConnected && (
            <span className="px-2 py-0.5 text-xs font-semibold bg-green-500/20 text-green-700 dark:text-green-400 rounded-full animate-pulse">
              LIVE
            </span>
          )}
          <div className={`p-2 rounded-lg ${colorInfo.text}`}>
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className={`text-5xl font-bold ${colorInfo.text}`}>{Math.round(bpm)}</div>
        <p className="text-sm text-muted-foreground mt-1">beats per minute</p>
      </div>

      {/* Modern progress bar */}
      <div className="mb-6">
        <div className="relative w-full h-3 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 bg-gradient-to-r from-primary to-accent`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2 px-1">
          <span>60</span>
          <span>100</span>
          <span>130</span>
        </div>
      </div>

      {/* Mini chart */}
      {bpmData.length > 1 && (
        <div className="h-14 -mx-6 px-6 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bpmData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis hide domain={[40, 160]} />
              <Line
                type="monotone"
                dataKey="bpm"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
