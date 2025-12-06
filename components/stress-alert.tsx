"use client"

import { useBLEStore } from "@/lib/ble-store"
import { Zap, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function StressAlert() {
  const currentVitals = useBLEStore((state) => state.currentVitals)

  if (!currentVitals) {
    return null
  }

  const { temperature, gsr, bpm } = currentVitals

  const comboThreshold = 60
  const tempDeviation = Math.min(Math.abs(temperature - 36.5) * 20, 100)
  const gsrDeviation = Math.min(((gsr - 30) / 30) * 100, 100)
  const bpmDeviation = Math.min(((bpm - 70) / 70) * 100, 100)

  const isComboTriggered =
    tempDeviation > comboThreshold * 0.6 && gsrDeviation > comboThreshold && bpmDeviation > comboThreshold * 0.7

  const stressLevel = currentVitals.stressLevel

  if (stressLevel === "calm" && !isComboTriggered) {
    return null
  }

  return (
    <Alert
      className={`glass-effect card-depth border-2 flex items-start gap-4 p-4 ${
        isComboTriggered || stressLevel === "high"
          ? "bg-destructive/10 border-destructive/30 text-destructive"
          : "bg-secondary/10 border-secondary/30 text-secondary"
      }`}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isComboTriggered ? <Zap className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
      </div>
      <div className="flex-1">
        <AlertDescription className="font-semibold mb-1">
          {isComboTriggered
            ? "Critical Stress Alert"
            : stressLevel === "high"
              ? "High Stress Detected"
              : "Mild Stress Detected"}
        </AlertDescription>
        <AlertDescription className="text-sm opacity-90">
          {isComboTriggered
            ? "Heart rate, skin conductance, and temperature are all elevated. Take a deep breath and try a mindfulness exercise."
            : stressLevel === "high"
              ? "Your stress levels are elevated. Consider taking a break or using one of our mindfulness tools."
              : "You're showing signs of mild stress. A quick relaxation technique might help."}
        </AlertDescription>
      </div>
    </Alert>
  )
}
