"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send } from "lucide-react"

interface Message {
  id: string
  text: string
  sender: "user" | "bot"
  timestamp: Date
}

const QUICK_ACTIONS = [
  { label: "I feel stressed", prompt: "I am feeling stressed right now" },
  { label: "Breathing exercise", prompt: "Can you guide me through a breathing exercise?" },
  { label: "Talk with me", prompt: "Can we talk about my feelings?" },
]

export function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hi! I'm here to support you. How are you feeling today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateBotResponse = (userMessage: string): string => {
    const responses = [
      "That sounds challenging. What specifically is making you feel this way?",
      "I understand. Would you like to try a mindfulness exercise?",
      "It's important to acknowledge these feelings. Let's work through this together.",
      "Thank you for sharing. Have you tried any relaxation techniques recently?",
      "Your feelings are valid. Would you like some coping suggestions?",
    ]
    return responses[Math.floor(Math.random() * responses.length)]
  }

  const handleSendMessage = async (text?: string) => {
    const messageText = text || input
    if (!messageText.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // Simulate bot response delay
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(messageText),
        sender: "bot",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMessage])
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="flex flex-col h-full px-4 sm:px-6 md:px-8 py-4 sm:py-6">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-foreground mb-2">Emotional Support</h1>
        <p className="text-muted-foreground">Chat with MoodMate</p>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-xs px-4 py-2 rounded-lg ${
                message.sender === "user"
                  ? "bg-primary text-primary-foreground rounded-br-none"
                  : "bg-muted text-muted-foreground rounded-bl-none"
              }`}
            >
              <p className="text-sm">{message.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-lg rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {QUICK_ACTIONS.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            size="sm"
            onClick={() => handleSendMessage(action.prompt)}
            className="text-xs h-auto py-2"
          >
            {action.label}
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Share how you're feeling..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
          className="bg-white/50"
        />
        <Button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || isLoading}
          size="icon"
          className="bg-primary hover:bg-primary/90"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
