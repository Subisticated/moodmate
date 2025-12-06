"use client"

import { Card } from "@/components/ui/card"
import { Wind } from "lucide-react"
import { useBLEStore } from "@/lib/ble-store"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

export function SpO2Indicator() {
  const currentVitals = useBLEStore((state) => state.currentVitals)
  const vitalsHistory = useBLEStore((state) => state.vitalsHistory)
  const isConnected = useBLEStore((state) => state.isConnected)

  const spO2 = currentVitals?.spO2 || 98

  const getStatusInfo = (value: number) => {
    if (value >= 95)
      return {
        label: "Optimal",
        color: "text-accent",
        bg: "from-accent/10 to-accent/5",
        border: "border-accent/20",
        icon: "check",
      }
    if (value >= 90)
      return {
        label: "Low",
        color: "text-secondary",
        bg: "from-secondary/10 to-secondary/5",
        border: "border-secondary/20",
        icon: "warn",
      }
    return {
      label: "Critical",
      color: "text-destructive",
      bg: "from-destructive/10 to-destructive/5",
      border: "border-destructive/20",
      icon: "alert",
    }
  }

  const statusInfo = getStatusInfo(spO2)

  const spO2Data = vitalsHistory.map((v) => ({
    time: new Date(v.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    spO2: v.spO2,
  }))

  return (
    <Card className={`p-6 glass-effect card-depth bg-gradient-to-br ${statusInfo.bg} border ${statusInfo.border}`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/20">
            <Wind className="w-5 h-5 text-accent" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Blood Oxygen</p>
            <p className="text-xs text-muted-foreground">Oxygen saturation</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isConnected && (
            <span className="px-2 py-0.5 text-xs font-semibold bg-green-500/20 text-green-700 dark:text-green-400 rounded-full animate-pulse">
              LIVE
            </span>
          )}
          <span className={`text-xs font-semibold px-3 py-1 rounded-full bg-card/80 ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <div className={`text-5xl font-bold ${statusInfo.color}`}>{Math.round(spO2)}%</div>
        <p className="text-sm text-muted-foreground mt-1">normal range 95-100%</p>
      </div>

      {/* Health indicator bar */}
      <div className="mb-6">
        <div className="relative w-full h-3 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 bg-gradient-to-r from-accent to-primary`}
            style={{ width: `${Math.max(((spO2 - 85) / 15) * 100, 0)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2 px-1">
          <span>85%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Mini chart */}
      {spO2Data.length > 1 && (
        <div className="h-14 -mx-6 px-6 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={spO2Data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis hide domain={[85, 100]} />
              <Line
                type="monotone"
                dataKey="spO2"
                stroke="hsl(var(--accent))"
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
