"use client"
import { BarChart3, MessageCircle, Wind, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

interface BottomNavigationProps {
  onTabChange: (tab: "dashboard" | "chatbot" | "mindfulness" | "profile") => void
  activeTab: "dashboard" | "chatbot" | "mindfulness" | "profile"
}

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "chatbot", label: "Chatbot", icon: MessageCircle },
  { id: "mindfulness", label: "Mindfulness", icon: Wind },
  { id: "profile", label: "Profile", icon: Settings },
] as const

export function BottomNavigation({ onTabChange, activeTab }: BottomNavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as any)}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-3 px-2 gap-1 text-xs font-medium transition-colors",
                activeTab === tab.id
                  ? "text-primary border-t-2 border-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
