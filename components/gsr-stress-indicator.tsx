"use client"

import { Card } from "@/components/ui/card"
import { Zap, Activity } from "lucide-react"
import { useBLEStore } from "@/lib/ble-store"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

export function GSRStressIndicator() {
  const currentVitals = useBLEStore((state) => state.currentVitals)
  const vitalsHistory = useBLEStore((state) => state.vitalsHistory)
  const isConnected = useBLEStore((state) => state.isConnected)

  const gsr = currentVitals?.gsr || 0

  const getStressInfo = (value: number) => {
    if (value < 40)
      return {
        label: "Calm",
        color: "text-primary",
        bg: "from-primary/10 to-primary/5",
        border: "border-primary/20",
        fill: "hsl(var(--primary))",
      }
    if (value < 70)
      return {
        label: "Mild",
        color: "text-secondary",
        bg: "from-secondary/10 to-secondary/5",
        border: "border-secondary/20",
        fill: "hsl(var(--secondary))",
      }
    return {
      label: "Stressed",
      color: "text-destructive",
      bg: "from-destructive/10 to-destructive/5",
      border: "border-destructive/20",
      fill: "hsl(var(--destructive))",
    }
  }

  const stressInfo = getStressInfo(gsr)

  const gsrData = vitalsHistory.map((v) => ({
    time: new Date(v.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    gsr: v.gsr,
  }))

  return (
    <Card className={`p-6 glass-effect card-depth bg-gradient-to-br ${stressInfo.bg} border ${stressInfo.border}`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-destructive/20">
            <Zap className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Stress Level</p>
            <p className="text-xs text-muted-foreground">Skin conductance response</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isConnected && (
            <span className="px-2 py-0.5 text-xs font-semibold bg-green-500/20 text-green-700 dark:text-green-400 rounded-full animate-pulse">
              LIVE
            </span>
          )}
          <Activity className={`w-4 h-4 animate-pulse ${stressInfo.color}`} />
          <span className={`text-xs font-semibold px-3 py-1 rounded-full bg-card/80 ${stressInfo.color}`}>
            {stressInfo.label}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <div className={`text-5xl font-bold ${stressInfo.color}`}>{gsr.toFixed(1)}</div>
        <p className="text-sm text-muted-foreground mt-1">microsiemens (µS)</p>
      </div>

      {/* Area chart visualization */}
      {gsrData.length > 1 && (
        <div className="h-16 -mx-6 px-6 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={gsrData}>
              <defs>
                <linearGradient id="colorGSR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={stressInfo.fill} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={stressInfo.fill} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis hide />
              <Area
                type="monotone"
                dataKey="gsr"
                stroke={stressInfo.fill}
                fillOpacity={1}
                fill="url(#colorGSR)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
