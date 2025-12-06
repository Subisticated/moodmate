"use client"

import { Card } from "@/components/ui/card"
import { Thermometer } from "lucide-react"
import { useBLEStore } from "@/lib/ble-store"
import { LineChart, Line, ResponsiveContainer } from "recharts"

export function TemperatureCard() {
  const currentVitals = useBLEStore((state) => state.currentVitals)
  const vitalsHistory = useBLEStore((state) => state.vitalsHistory)
  const isConnected = useBLEStore((state) => state.isConnected)

  const temp = currentVitals?.temperature || 36.5

  const getTempInfo = (value: number) => {
    if (value < 36.0)
      return { text: "text-primary", bg: "from-primary/10 to-primary/5", border: "border-primary/20", status: "Low" }
    if (value < 37.0)
      return { text: "text-accent", bg: "from-accent/10 to-accent/5", border: "border-accent/20", status: "Normal" }
    if (value < 38.0)
      return {
        text: "text-secondary",
        bg: "from-secondary/10 to-secondary/5",
        border: "border-secondary/20",
        status: "Elevated",
      }
    return {
      text: "text-destructive",
      bg: "from-destructive/10 to-destructive/5",
      border: "border-destructive/20",
      status: "High",
    }
  }

  const tempInfo = getTempInfo(temp)

  const tempData = vitalsHistory.map((v) => ({
    time: new Date(v.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    temp: v.temperature,
  }))

  return (
    <Card className={`p-6 glass-effect card-depth bg-gradient-to-br ${tempInfo.bg} border ${tempInfo.border}`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-secondary/20">
            <Thermometer className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Body Temperature</p>
            <p className="text-xs text-muted-foreground">{tempInfo.status}</p>
          </div>
        </div>
        {isConnected && (
          <span className="px-2 py-0.5 text-xs font-semibold bg-green-500/20 text-green-700 dark:text-green-400 rounded-full animate-pulse">
            LIVE
          </span>
        )}
      </div>

      <div className="mb-6">
        <div className={`text-5xl font-bold ${tempInfo.text}`}>{temp.toFixed(1)}°</div>
        <p className="text-sm text-muted-foreground mt-1">celsius</p>
      </div>

      {/* Sparkline chart */}
      {tempData.length > 1 && (
        <div className="h-12 -mx-6 px-6 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={tempData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <Line
                type="monotone"
                dataKey="temp"
                stroke="hsl(var(--secondary))"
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
