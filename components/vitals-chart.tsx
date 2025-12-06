"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useBLEStore } from "@/lib/ble-store"
import { Card } from "@/components/ui/card"

interface VitalsChartProps {
  dataKey: "temperature" | "gsr"
  label: string
  color: string
}

export function VitalsChart({ dataKey, label, color }: VitalsChartProps) {
  const vitalsHistory = useBLEStore((state) => state.vitalsHistory)

  const data = vitalsHistory.map((v) => ({
    time: new Date(v.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    value: dataKey === "temperature" ? v.temperature : v.gsr,
  }))

  return (
    <Card className="p-4 bg-white/50 backdrop-blur-sm border-muted">
      <p className="text-sm font-medium text-foreground mb-4">{label}</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
            }}
          />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
