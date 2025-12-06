"use client"

import type React from "react"

import { Card } from "@/components/ui/card"

interface VitalsCardProps {
  label: string
  value: number
  unit: string
  icon: React.ReactNode
}

export function VitalsCard({ label, value, unit, icon }: VitalsCardProps) {
  return (
    <Card className="flex items-center gap-4 p-6 bg-white/50 backdrop-blur-sm border-muted">
      <div className="text-3xl text-primary/60">{icon}</div>
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold text-foreground">
          {value.toFixed(1)}
          <span className="text-sm text-muted-foreground ml-1">{unit}</span>
        </p>
      </div>
    </Card>
  )
}
