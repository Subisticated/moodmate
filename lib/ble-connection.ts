import { useBLEStore, getStressLevel, type VitalsData } from "./ble-store"

const SERVICE_UUID = "0000180a-0000-1000-8000-00805f9b34fb"
const TEMP_CHARACTERISTIC = "00002a1c-0000-1000-8000-00805f9b34fb"
const GSR_CHARACTERISTIC = "00002a58-0000-1000-8000-00805f9b34fb"

// Function to handle temperature change
function handleTempChange(temperature: number) {
  updateVitals({ temperature })
}

// Function to handle GSR change
function handleGSRChange(gsr: number) {
  updateVitals({ gsr })
}

// Function to update vitals data
function updateVitals(partial: Partial<VitalsData>) {
  const store = useBLEStore.getState()
  const current = store.currentVitals || {
    temperature: 36.5,
    gsr: 0,
    timestamp: Date.now(),
    stressLevel: "calm",
  }

  const updated: VitalsData = {
    temperature: partial.temperature ?? current.temperature,
    gsr: partial.gsr ?? current.gsr,
    timestamp: Date.now(),
    stressLevel: getStressLevel(partial.temperature ?? current.temperature, partial.gsr ?? current.gsr),
  }

  store.setCurrentVitals(updated)
  store.addVitals(updated)
}

// Function to handle BLE device disconnection
function handleDisconnect() {
  useBLEStore.getState().setConnected(false)
}

// Exported function to disconnect BLE device
export async function disconnectBLEDevice() {
  const store = useBLEStore.getState()
  const device = store.device

  if (device?.gatt?.connected) {
    await device.gatt.disconnect()
  }

  store.setConnected(false)
  store.setDevice(null)
}
