"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { Chatbot } from "@/components/chatbot"
import { Mindfulness } from "@/components/mindfulness"
import { Profile } from "@/components/profile"
import { BottomNavigation } from "@/components/bottom-navigation"

export default function Home() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "chatbot" | "mindfulness" | "profile">("dashboard")

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 pb-20">
      <div className="w-full h-full">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "chatbot" && <Chatbot />}
        {activeTab === "mindfulness" && <Mindfulness />}
        {activeTab === "profile" && <Profile />}
      </div>
      <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
