import { useBLEStore, getStressLevel, type VitalsData } from "./ble-store"

// MoodMate-Wearable specific UUIDs
const SERVICE_UUID = "a7df2000-4156-11ec-81d3-0242ac130003"
const HEART_RATE_UUID = "a7df2001-4156-11ec-81d3-0242ac130003"
const SPO2_UUID = "a7df2002-4156-11ec-81d3-0242ac130003"
const TEMPERATURE_UUID = "a7df2003-4156-11ec-81d3-0242ac130003"
const GSR_UUID = "a7df2004-4156-11ec-81d3-0242ac130003"

let reconnectTimeout: NodeJS.Timeout | null = null
const characteristic_handlers: Map<string, (event: Event) => void> = new Map()

// Check if Web Bluetooth is supported
export function isBluetoothSupported(): boolean {
  return typeof navigator !== "undefined" && "bluetooth" in navigator
}

export async function connectDevice() {
  try {
    // Check browser support first
    if (!isBluetoothSupported()) {
      throw new Error("Web Bluetooth is not supported in this browser. Please use Chrome, Edge, or Opera.")
    }

    console.log("[BLE] Starting device scan for MoodMate devices")

    const device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: "MoodMate" }],
      optionalServices: [SERVICE_UUID],
    })

    console.log("[BLE] Device found:", device.name)

    const store = useBLEStore.getState()
    store.setDevice(device)

    const server = await device.gatt!.connect()
    console.log("[BLE] GATT server connected")

    const service = await server.getPrimaryService(SERVICE_UUID)
    console.log("[BLE] Service obtained")

    await subscribeToCharacteristic(service, HEART_RATE_UUID, onHeartRateUpdate)
    await subscribeToCharacteristic(service, SPO2_UUID, onSpO2Update)
    await subscribeToCharacteristic(service, TEMPERATURE_UUID, onTemperatureUpdate)
    await subscribeToCharacteristic(service, GSR_UUID, onGSRUpdate)

    store.setConnected(true)
    store.addConnectedDevice("MoodMate-Wearable")

    device.addEventListener("gattserverdisconnected", handleDisconnect)

    console.log("[BLE] All characteristics subscribed successfully")
    return true
  } catch (error: any) {
    console.error("[BLE] Connection error:", error)
    useBLEStore.getState().setConnected(false)

    if (error.name === "NotAllowedError") {
      throw new Error("Bluetooth permission denied")
    } else if (error.name === "NotFoundError") {
      throw new Error("No MoodMate device found. Make sure your device is powered on and nearby.")
    } else if (error.name === "NotSupportedError") {
      throw new Error("Bluetooth not supported on this device")
    }

    throw error
  }
}

async function subscribeToCharacteristic(
  service: BluetoothRemoteGATTService,
  uuid: string,
  handler: (event: Event) => void,
) {
  try {
    const characteristic = await service.getCharacteristic(uuid)
    await characteristic.startNotifications()
    characteristic.addEventListener("characteristicvaluechanged", handler)
    characteristic_handlers.set(uuid, handler)
    console.log("[BLE] Subscribed to characteristic:", uuid)
  } catch (error) {
    console.error("[BLE] Failed to subscribe to characteristic:", uuid, error)
    throw new Error(`Notifications not supported for ${uuid}`)
  }
}

function onHeartRateUpdate(event: Event) {
  const target = event.target as BluetoothRemoteGATTCharacteristic
  const value = target.value!
  const bpm = value.getUint8(0)
  console.log("[BLE] ❤️  Heart rate:", bpm, "BPM")
  updateVitals({ bpm })
}

function onSpO2Update(event: Event) {
  const target = event.target as BluetoothRemoteGATTCharacteristic
  const value = target.value!
  const spO2 = value.getUint8(0)
  console.log("[BLE] 🫁 SpO2:", spO2, "%")
  updateVitals({ spO2 })
}

function onTemperatureUpdate(event: Event) {
  const target = event.target as BluetoothRemoteGATTCharacteristic
  const value = target.value!
  const temperature = value.getFloat32(0, true)
  console.log("[BLE] 🌡️  Temperature:", temperature.toFixed(1), "°C")
  updateVitals({ temperature })
}

function onGSRUpdate(event: Event) {
  const target = event.target as BluetoothRemoteGATTCharacteristic
  const value = target.value!
  const gsr = value.getUint16(0, true)
  console.log("[BLE] 💧 GSR:", gsr)
  updateVitals({ gsr })
}

function updateVitals(partial: Partial<VitalsData>) {
  const store = useBLEStore.getState()
  const current = store.currentVitals || {
    temperature: 36.5,
    gsr: 0,
    bpm: 70,
    spO2: 98,
    timestamp: Date.now(),
    stressLevel: "calm",
  }

  const updated: VitalsData = {
    temperature: partial.temperature ?? current.temperature,
    gsr: partial.gsr ?? current.gsr,
    bpm: partial.bpm ?? current.bpm,
    spO2: partial.spO2 ?? current.spO2,
    timestamp: Date.now(),
    stressLevel: getStressLevel(
      partial.temperature ?? current.temperature,
      partial.gsr ?? current.gsr,
      partial.bpm ?? current.bpm,
      store.baselineTemp,
      store.baselineGSR,
      store.baselineBPM,
    ),
  }

  store.setCurrentVitals(updated)
  store.addVitals(updated)
}

function handleDisconnect() {
  console.log("[BLE] ⚠️  Device disconnected")
  useBLEStore.getState().setConnected(false)

  if (reconnectTimeout) clearTimeout(reconnectTimeout)
  reconnectTimeout = setTimeout(() => {
    console.log("[BLE] 🔄 Attempting automatic reconnect...")
    connectDevice().catch((err) => {
      console.error("[BLE] ❌ Auto-reconnect failed:", err)
    })
  }, 5000)
}

export async function disconnectDevice() {
  try {
    console.log("[BLE] Disconnecting device")

    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
      reconnectTimeout = null
    }

    const store = useBLEStore.getState()
    const device = store.device

    if (device?.gatt?.connected) {
      characteristic_handlers.forEach((handler, uuid) => {
        // Attempt to unsubscribe
        console.log("[BLE] Removing listener for:", uuid)
      })
      characteristic_handlers.clear()

      await device.gatt.disconnect()
      console.log("[BLE] ✅ Device disconnected successfully")
    }

    store.setConnected(false)
    store.setDevice(null)
    const deviceName = store.device?.name || "MoodMate-Device"
    store.removeConnectedDevice(deviceName)
  } catch (error) {
    console.error("[BLE] Error during disconnect:", error)
    useBLEStore.getState().setConnected(false)
  }
}
