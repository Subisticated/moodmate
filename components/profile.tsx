"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Moon, Sun, Shield, Smartphone, Users, Bell, Trash2, Plus, X } from "lucide-react"
import { useBLEStore } from "@/lib/ble-store"

export function Profile() {
  const {
    theme,
    baselineTemp,
    baselineGSR,
    baselineBPM,
    storeDataLocally,
    trustedContacts,
    connectedDevices,
    notificationsEnabled,
    setTheme,
    setBaselineTemp,
    setBaselineGSR,
    setBaselineBPM,
    setStoreDataLocally,
    addTrustedContact,
    removeTrustedContact,
    removeConnectedDevice,
    setNotificationsEnabled,
    clearAllData,
  } = useBLEStore()

  const [newContactName, setNewContactName] = useState("")
  const [newContactPhone, setNewContactPhone] = useState("")
  const [showAddContact, setShowAddContact] = useState(false)

  const handleAddContact = () => {
    if (newContactName.trim() && newContactPhone.trim()) {
      addTrustedContact({
        id: Date.now().toString(),
        name: newContactName,
        phone: newContactPhone,
      })
      setNewContactName("")
      setNewContactPhone("")
      setShowAddContact(false)
    }
  }

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setTheme(newTheme)
    document.documentElement.classList.toggle("dark")
  }

  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all vitals history? This cannot be undone.")) {
      clearAllData()
    }
  }

  return (
    <div className="space-y-6 px-4 sm:px-6 md:px-8 py-4 sm:py-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Settings & Profile</h1>
        <p className="text-muted-foreground">Personalize your MoodMate experience</p>
      </div>

      {/* Theme Section */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          {theme === "light" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          Theme
        </h2>
        <Button onClick={toggleTheme} variant="outline" className="w-full bg-transparent">
          {theme === "light" ? "Switch to Dark" : "Switch to Light"}
        </Button>
      </Card>

      {/* Baseline Calibration */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4">Baseline Calibration</h2>
        <div className="space-y-4">
          <div>
            <Label className="text-foreground">Normal Temperature (°C)</Label>
            <div className="flex gap-2 mt-2">
              <Input
                type="number"
                step="0.1"
                value={baselineTemp}
                onChange={(e) => setBaselineTemp(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-muted-foreground text-sm py-2">{baselineTemp.toFixed(1)}°C</span>
            </div>
          </div>
          <div>
            <Label className="text-foreground">Normal GSR (kΩ)</Label>
            <div className="flex gap-2 mt-2">
              <Input
                type="number"
                value={baselineGSR}
                onChange={(e) => setBaselineGSR(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-muted-foreground text-sm py-2">{baselineGSR}kΩ</span>
            </div>
          </div>
          <div>
            <Label className="text-foreground">Normal BPM (beats/min)</Label>
            <div className="flex gap-2 mt-2">
              <Input
                type="number"
                value={baselineBPM}
                onChange={(e) => setBaselineBPM(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-muted-foreground text-sm py-2">{baselineBPM} BPM</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Data Privacy */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Data Privacy
        </h2>
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <p className="text-foreground font-medium">Store data locally only</p>
            <p className="text-sm text-muted-foreground">No data sent to servers</p>
          </div>
          <Button
            variant={storeDataLocally ? "default" : "outline"}
            onClick={() => setStoreDataLocally(!storeDataLocally)}
            className="w-20"
          >
            {storeDataLocally ? "ON" : "OFF"}
          </Button>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleClearData}
          className="w-full flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Clear All Data
        </Button>
      </Card>

      {/* Notifications */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notifications
        </h2>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-foreground font-medium">Stress Alerts</p>
            <p className="text-sm text-muted-foreground">Get notified during high stress events</p>
          </div>
          <Button
            variant={notificationsEnabled ? "default" : "outline"}
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className="w-20"
          >
            {notificationsEnabled ? "ON" : "OFF"}
          </Button>
        </div>
      </Card>

      {/* BLE Connection Settings */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5" />
          Bluetooth Settings
        </h2>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {connectedDevices.length > 0
              ? `${connectedDevices.length} device${connectedDevices.length !== 1 ? "s" : ""} connected`
              : "No devices connected"}
          </p>
          {connectedDevices.length > 0 && (
            <div className="space-y-2">
              {connectedDevices.map((device) => (
                <div key={device} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
                  <span className="text-sm text-foreground">{device}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeConnectedDevice(device)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">Manage connected devices from the Dashboard</p>
        </div>
      </Card>

      {/* Trusted Contacts */}
      <Card className="p-6 bg-white/50 backdrop-blur-sm border-muted">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Trusted Contacts
        </h2>
        <p className="text-sm text-muted-foreground mb-4">Add emergency contacts to reach out during high stress</p>

        {trustedContacts.length > 0 && (
          <div className="space-y-2 mb-4">
            {trustedContacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{contact.name}</p>
                  <p className="text-xs text-muted-foreground">{contact.phone}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeTrustedContact(contact.id)}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {!showAddContact ? (
          <Button
            variant="outline"
            className="w-full bg-transparent flex items-center justify-center gap-2"
            onClick={() => setShowAddContact(true)}
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </Button>
        ) : (
          <div className="space-y-3 bg-muted/20 p-4 rounded-lg">
            <Input
              placeholder="Contact name"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              className="bg-background"
            />
            <Input
              placeholder="Phone number"
              value={newContactPhone}
              onChange={(e) => setNewContactPhone(e.target.value)}
              className="bg-background"
            />
            <div className="flex gap-2">
              <Button
                onClick={handleAddContact}
                disabled={!newContactName.trim() || !newContactPhone.trim()}
                className="flex-1"
              >
                Save
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddContact(false)
                  setNewContactName("")
                  setNewContactPhone("")
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
