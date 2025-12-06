"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { StressAlert } from "./stress-alert"
import { ConnectionStatus } from "./connection-status"
import { BPMGauge } from "./bpm-gauge"
import { SpO2Indicator } from "./spo2-indicator"
import { TemperatureCard } from "./temperature-card"
import { GSRStressIndicator } from "./gsr-stress-indicator"
import { useBLEStore, getStressLevel } from "@/lib/ble-store"
import { connectDevice, disconnectDevice, isBluetoothSupported } from "@/lib/ble"
import { Heart, Zap, Loader2, AlertCircle, WifiOff } from "lucide-react"

export function Dashboard() {
  const currentVitals = useBLEStore((state) => state.currentVitals)
  const isConnected = useBLEStore((state) => state.isConnected)
  const baselineTemp = useBLEStore((state) => state.baselineTemp)
  const baselineGSR = useBLEStore((state) => state.baselineGSR)
  const baselineBPM = useBLEStore((state) => state.baselineBPM)

  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [bluetoothSupported, setBluetoothSupported] = useState(true)

  useEffect(() => {
    // Check Bluetooth support on mount
    setBluetoothSupported(isBluetoothSupported())
  }, [])

  useEffect(() => {
    if (!isConnected && !currentVitals) {
      const interval = setInterval(() => {
        const store = useBLEStore.getState()
        const temperature = baselineTemp + Math.random() * 1.5 - 0.75
        const gsr = baselineGSR + Math.random() * 50 - 25
        const bpm = baselineBPM + Math.random() * 40 - 20
        const spO2 = 96 + Math.random() * 4 - 2

        const stressLevel = getStressLevel(temperature, gsr, bpm, baselineTemp, baselineGSR, baselineBPM)

        store.addVitals({
          temperature,
          gsr,
          bpm,
          spO2,
          timestamp: Date.now(),
          stressLevel,
        })
        store.setCurrentVitals({
          temperature,
          gsr,
          bpm,
          spO2,
          timestamp: Date.now(),
          stressLevel,
        })
      }, 2000)
      return () => clearInterval(interval)
    }
  }, [isConnected, currentVitals, baselineTemp, baselineGSR, baselineBPM])

  const handleConnect = async () => {
    setIsConnecting(true)
    setConnectionError(null)
    try {
      await connectDevice()
    } catch (error: any) {
      setConnectionError(error.message || "Failed to connect to wearable")
      console.error("Connection error:", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnectDevice()
    } catch (error: any) {
      setConnectionError(error.message || "Failed to disconnect")
    }
  }

  return (
    <div className="h-screen w-full bg-gradient-to-br from-background via-background to-muted/20 overflow-auto flex flex-col">
      {/* Header Section */}
      <div className="px-4 sm:px-6 md:px-8 pt-4 sm:pt-6 md:pt-8 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              Wellness Monitor
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">Real-time health insights and stress detection</p>
          </div>
          <ConnectionStatus />
        </div>
      </div>

      {/* Alert Banner */}
      <div className="px-4 sm:px-6 md:px-8">
        <StressAlert />
      </div>

      {/* Bluetooth Not Supported Warning */}
      {!bluetoothSupported && (
        <div className="mx-4 sm:mx-6 md:mx-8 my-4 sm:my-6 p-3 sm:p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2 sm:gap-3">
          <WifiOff className="w-4 h-4 sm:w-5 sm:h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm sm:text-base font-semibold text-destructive">Web Bluetooth Not Supported</p>
            <p className="text-xs sm:text-sm text-destructive/80">
              Please use Chrome, Edge, or Opera browser on a device that supports Bluetooth.
            </p>
          </div>
        </div>
      )}

      {connectionError && (
        <div className="mx-4 sm:mx-6 md:mx-8 my-4 sm:my-6 p-3 sm:p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2 sm:gap-3">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm sm:text-base font-semibold text-destructive">Connection Error</p>
            <p className="text-xs sm:text-sm text-destructive/80">{connectionError}</p>
          </div>
          {!isConnected && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setConnectionError(null)
                handleConnect()
              }}
              className="text-xs"
            >
              Retry
            </Button>
          )}
        </div>
      )}

      <div className="flex-1 px-4 sm:px-6 md:px-8 overflow-auto">
        {currentVitals && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
              <div className="animate-fade-slide-in">
                <BPMGauge />
              </div>
              <div className="animate-fade-slide-in" style={{ animationDelay: "0.1s" }}>
                <SpO2Indicator />
              </div>
              <div className="animate-fade-slide-in" style={{ animationDelay: "0.2s" }}>
                <TemperatureCard />
              </div>
              <div className="animate-fade-slide-in" style={{ animationDelay: "0.3s" }}>
                <GSRStressIndicator />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Connection Button */}
      <div className="px-4 sm:px-6 md:px-8 pb-6 sm:pb-8 md:pb-10">
        <Button
          onClick={isConnected ? handleDisconnect : handleConnect}
          disabled={isConnecting || !bluetoothSupported}
          className={`w-full h-10 sm:h-12 text-sm sm:text-base font-semibold transition-all duration-300 ${
            isConnected
              ? "bg-gradient-to-r from-stress-high to-destructive hover:shadow-lg hover:shadow-destructive/30"
              : "bg-gradient-to-r from-stress-calm to-primary hover:shadow-lg hover:shadow-primary/30"
          }`}
        >
          {isConnecting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Connecting to MoodMate-Wearable...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              {isConnected ? "Disconnect Wearable" : "Connect MoodMate-Wearable"}
            </>
          )}
        </Button>
        {!bluetoothSupported && (
          <p className="text-xs text-center text-muted-foreground mt-2">
            Web Bluetooth is required to connect to the wearable device
          </p>
        )}
      </div>
    </div>
  )
}
