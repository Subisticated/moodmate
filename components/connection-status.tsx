"use client"

import { useBLEStore } from "@/lib/ble-store"
import { Wifi, WifiOff } from "lucide-react"

export function ConnectionStatus() {
  const isConnected = useBLEStore((state) => state.isConnected)

  return (
    <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-card/50 glass-effect border border-border/50">
      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <Wifi className="w-4 h-4 text-accent" />
            <span className="text-xs font-medium text-foreground">Connected</span>
          </>
        ) : (
          <>
            <div className="w-2 h-2 rounded-full bg-muted-foreground" />
            <WifiOff className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Disconnected</span>
          </>
        )}
      </div>
    </div>
  )
}
