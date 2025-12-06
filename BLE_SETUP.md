# MoodMate Web Bluetooth Setup

## Overview
The MoodMate app connects to your ESP32 wearable device via Web Bluetooth to receive real-time health data.

## Hardware Configuration

### Device Details
- **Device Name**: `MoodMate-Wearable`
- **Service UUID**: `a7df2000-4156-11ec-81d3-0242ac130003`

### Characteristics
| Metric | UUID | Data Type | Format |
|--------|------|-----------|--------|
| Heart Rate (BPM) | `a7df2001-4156-11ec-81d3-0242ac130003` | Uint8 (1 byte) | `value.getUint8(0)` |
| SpO₂ (%) | `a7df2002-4156-11ec-81d3-0242ac130003` | Uint8 (1 byte) | `value.getUint8(0)` |
| Temperature (°C) | `a7df2003-4156-11ec-81d3-0242ac130003` | Float32 (4 bytes) | `value.getFloat32(0, true)` |
| GSR (µS) | `a7df2004-4156-11ec-81d3-0242ac130003` | Uint16 (2 bytes) | `value.getUint16(0, true)` |

*Note: All multi-byte values use little-endian byte order*

## Browser Support

### Supported Browsers
✅ Chrome (desktop & Android)
✅ Edge (desktop & Android)
✅ Opera (desktop & Android)

### Not Supported
❌ Firefox
❌ Safari
❌ iOS devices (Apple does not support Web Bluetooth)

## How to Connect

1. **Power on your ESP32 wearable** - Ensure it's advertising as "MoodMate-Wearable"

2. **Open the app** in a supported browser (Chrome/Edge/Opera)

3. **Click "Connect MoodMate-Wearable"** button on the dashboard

4. **Select your device** from the browser's Bluetooth pairing dialog

5. **Wait for connection** - You'll see:
   - Connection status turns green
   - "LIVE" badges appear on all metric cards
   - Real-time data starts streaming

## Features

### Live Data Streaming
- ❤️ **Heart Rate**: Updates every notification (BPM)
- 🫁 **SpO₂**: Blood oxygen percentage
- 🌡️ **Temperature**: Body temperature in Celsius
- 💧 **GSR**: Galvanic skin response (stress indicator)

### Auto-Reconnect
If the device disconnects unexpectedly, the app will automatically attempt to reconnect after 5 seconds.

### Data Visualization
- Real-time charts for each metric
- Color-coded status indicators
- Historical data tracking (last 60 readings)

## Connection Status

### Green Indicator
✅ Connected and receiving data

### Red Indicator  
⚠️ Disconnected - Click "Connect MoodMate-Wearable" to reconnect

## Error Messages

### "Web Bluetooth Not Supported"
- Use Chrome, Edge, or Opera browser
- Ensure you're not on iOS

### "MoodMate-Wearable device not found"
- Check that your ESP32 is powered on
- Verify it's advertising with the correct name
- Make sure you're within Bluetooth range (~10m)

### "Bluetooth permission denied"
- Click the connect button again
- Allow Bluetooth access when prompted by the browser

### "Connection Error"
- Click the "Retry" button
- Try refreshing the page
- Restart your ESP32 device

## Development

### BLE Module Location
`/lib/ble.ts` - Core Bluetooth connection logic

### Key Functions
```typescript
// Connect to device
await connectDevice()

// Disconnect
await disconnectDevice()

// Check browser support
isBluetoothSupported()
```

### State Management
Uses Zustand store (`/lib/ble-store.ts`) for global state:
- `isConnected: boolean`
- `currentVitals: VitalsData`
- `vitalsHistory: VitalsData[]`
- Baseline values for stress calculation

### Console Logs
All BLE operations are logged with `[BLE]` prefix:
```
[BLE] Starting device scan for MoodMate-Wearable
[BLE] Device found: MoodMate-Wearable
[BLE] GATT server connected
[BLE] ❤️ Heart rate: 72 BPM
[BLE] 🫁 SpO2: 98 %
[BLE] 🌡️ Temperature: 36.5 °C
[BLE] 💧 GSR: 45
```

## Testing Without Hardware

The app includes a demo mode that generates simulated vitals when not connected. This allows you to:
- Test the UI without a physical device
- See how the metrics update
- Verify stress detection algorithms

## Troubleshooting

1. **Device not appearing in pairing dialog**
   - Ensure ESP32 is advertising
   - Check device name is exactly "MoodMate-Wearable"
   - Verify Service UUID is correct

2. **Connection succeeds but no data**
   - Check that characteristics are properly configured
   - Verify notifications are enabled on ESP32 side
   - Check console for subscription errors

3. **Data looks incorrect**
   - Verify byte order (little-endian)
   - Check data types match (Uint8, Uint16, Float32)
   - Ensure ESP32 is sending correct format

## Security Notes

- ✅ All data stored locally only (configurable)
- ✅ No server transmission by default
- ✅ User must explicitly grant Bluetooth permission
- ✅ Connection requires user interaction (button click)
