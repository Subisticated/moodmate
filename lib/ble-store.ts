import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface VitalsData {
  temperature: number
  gsr: number
  bpm: number
  spO2: number
  timestamp: number
  stressLevel: "calm" | "mild" | "high"
}

interface TrustedContact {
  id: string
  name: string
  phone: string
}

interface BLEStore {
  isConnected: boolean
  vitalsHistory: VitalsData[]
  currentVitals: VitalsData | null
  device: BluetoothDevice | null
  theme: "light" | "dark"
  baselineTemp: number
  baselineGSR: number
  baselineBPM: number
  storeDataLocally: boolean
  trustedContacts: TrustedContact[]
  connectedDevices: string[]
  notificationsEnabled: boolean

  setConnected: (connected: boolean) => void
  addVitals: (vitals: VitalsData) => void
  setCurrentVitals: (vitals: VitalsData) => void
  setDevice: (device: BluetoothDevice | null) => void
  setTheme: (theme: "light" | "dark") => void
  setBaselineTemp: (temp: number) => void
  setBaselineGSR: (gsr: number) => void
  setBaselineBPM: (bpm: number) => void
  setStoreDataLocally: (store: boolean) => void
  addTrustedContact: (contact: TrustedContact) => void
  removeTrustedContact: (id: string) => void
  addConnectedDevice: (device: string) => void
  removeConnectedDevice: (device: string) => void
  setNotificationsEnabled: (enabled: boolean) => void
  clearAllData: () => void
}

export const useBLEStore = create<BLEStore>()(
  persist(
    (set) => ({
      isConnected: false,
      vitalsHistory: [],
      currentVitals: null,
      device: null,
      theme: "light",
      baselineTemp: 36.5,
      baselineGSR: 30,
      baselineBPM: 70,
      storeDataLocally: true,
      trustedContacts: [],
      connectedDevices: [],
      notificationsEnabled: true,

      setConnected: (connected) => set({ isConnected: connected }),
      addVitals: (vitals) =>
        set((state) => ({
          vitalsHistory: [...state.vitalsHistory.slice(-59), vitals],
        })),
      setCurrentVitals: (vitals) => set({ currentVitals: vitals }),
      setDevice: (device) => set({ device }),
      setTheme: (theme) => set({ theme }),
      setBaselineTemp: (temp) => set({ baselineTemp: temp }),
      setBaselineGSR: (gsr) => set({ baselineGSR: gsr }),
      setBaselineBPM: (bpm) => set({ baselineBPM: bpm }),
      setStoreDataLocally: (store) => set({ storeDataLocally: store }),
      addTrustedContact: (contact) =>
        set((state) => ({
          trustedContacts: [...state.trustedContacts, contact],
        })),
      removeTrustedContact: (id) =>
        set((state) => ({
          trustedContacts: state.trustedContacts.filter((c) => c.id !== id),
        })),
      addConnectedDevice: (device) =>
        set((state) => ({
          connectedDevices: [...new Set([...state.connectedDevices, device])],
        })),
      removeConnectedDevice: (device) =>
        set((state) => ({
          connectedDevices: state.connectedDevices.filter((d) => d !== device),
        })),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      clearAllData: () =>
        set({
          vitalsHistory: [],
          currentVitals: null,
          trustedContacts: [],
        }),
    }),
    {
      name: "moodmate-store",
    },
  ),
)

export function getStressLevel(
  temperature: number,
  gsr: number,
  bpm: number,
  baselineTemp: number,
  baselineGSR: number,
  baselineBPM: number,
): "calm" | "mild" | "high" {
  const tempDeviation = Math.min(Math.abs(temperature - baselineTemp) * 20, 100)
  const gsrDeviation = Math.min(((gsr - baselineGSR) / baselineGSR) * 100, 100)
  const bpmDeviation = Math.min(((bpm - baselineBPM) / baselineBPM) * 100, 100)

  const comboThreshold = 60
  if (tempDeviation > comboThreshold * 0.6 && gsrDeviation > comboThreshold && bpmDeviation > comboThreshold * 0.7) {
    return "high"
  }

  const avgDeviation = (tempDeviation + gsrDeviation + bpmDeviation) / 3

  if (avgDeviation < 30) return "calm"
  if (avgDeviation < 60) return "mild"
  return "high"
}
