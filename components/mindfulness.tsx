"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Wind, Music, BookOpen, X } from "lucide-react"

interface MindfulnessActivity {
  id: string
  title: string
  description: string
  duration: string
  icon: React.ReactNode
  type: "breathing" | "music" | "relaxation"
}

const ACTIVITIES: MindfulnessActivity[] = [
  {
    id: "1",
    title: "Box Breathing",
    description: "Calm your nervous system with deep breathing",
    duration: "2 min",
    icon: <Wind className="w-8 h-8" />,
    type: "breathing",
  },
  {
    id: "2",
    title: "Calming Tones",
    description: "Soothing ambient music for relaxation",
    duration: "5 min",
    icon: <Music className="w-8 h-8" />,
    type: "music",
  },
  {
    id: "3",
    title: "Body Scan",
    description: "Progressive relaxation through mindfulness",
    duration: "3 min",
    icon: <BookOpen className="w-8 h-8" />,
    type: "relaxation",
  },
  {
    id: "4",
    title: "4-7-8 Breathing",
    description: "Advanced breathing technique for deep rest",
    duration: "2 min",
    icon: <Wind className="w-8 h-8" />,
    type: "breathing",
  },
]

function BreathingAnimation({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)
  const steps = ["Breathe In", "Hold", "Exhale", "Hold"]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="p-8 text-center">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-foreground">Box Breathing</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex justify-center mb-8">
            <div
              className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent animate-breathing"
              style={{
                animation: `breathing ${4 + step * 1}s ease-in-out infinite`,
              }}
            />
          </div>

          <div className="text-xl font-semibold text-primary mb-8">{steps[step % 4]}</div>

          <div className="flex gap-2 justify-center mb-8">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full transition-colors ${i === step % 4 ? "bg-primary" : "bg-muted"}`}
              />
            ))}
          </div>

          <p className="text-sm text-muted-foreground mb-8">Follow the circle. Breathe with the animation.</p>

          <Button variant="outline" onClick={() => setStep((s) => s + 1)} className="w-full mb-2">
            Next Step
          </Button>
          <Button variant="outline" onClick={onClose} className="w-full bg-transparent">
            Exit
          </Button>
        </div>
      </Card>
    </div>
  )
}

export function Mindfulness() {
  const [activeActivity, setActiveActivity] = useState<string | null>(null)

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 py-4 sm:py-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Mindfulness Tools</h1>
        <p className="text-muted-foreground">Quick calming exercises</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ACTIVITIES.map((activity) => (
          <Card
            key={activity.id}
            onClick={() => setActiveActivity(activity.id)}
            className="p-4 cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all bg-white/50 backdrop-blur-sm"
          >
            <div className="text-4xl mb-3 text-primary/60">{activity.icon}</div>
            <h3 className="font-semibold text-foreground mb-1">{activity.title}</h3>
            <p className="text-sm text-muted-foreground mb-2">{activity.description}</p>
            <p className="text-xs text-primary font-medium">{activity.duration}</p>
          </Card>
        ))}
      </div>

      {activeActivity === "1" && <BreathingAnimation onClose={() => setActiveActivity(null)} />}
    </div>
  )
}
