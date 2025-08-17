"use client"

import React, { createContext, useContext, ReactNode } from "react"
import { ToastContainer } from "@/components/ui/toast"

interface ToastContextType {
  showSuccess: (title: string, message?: string) => void
  showError: (title: string, message?: string) => void
  showWarning: (title: string, message?: string) => void
  showInfo: (title: string, message?: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = React.useState<Array<{
    id: string
    type: "success" | "error" | "warning" | "info"
    title: string
    message?: string
    duration?: number
  }>>([])

  const addToast = (toast: {
    type: "success" | "error" | "warning" | "info"
    title: string
    message?: string
    duration?: number
  }) => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts(prev => [...prev, { ...toast, id }])
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  const showSuccess = (title: string, message?: string) => {
    addToast({ type: "success", title, message })
  }

  const showError = (title: string, message?: string) => {
    addToast({ type: "error", title, message })
  }

  const showWarning = (title: string, message?: string) => {
    addToast({ type: "warning", title, message })
  }

  const showInfo = (title: string, message?: string) => {
    addToast({ type: "info", title, message })
  }

  const toastValue = {
    showSuccess,
    showError,
    showWarning,
    showInfo,
  }

  return (
    <ToastContext.Provider value={toastValue}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
} 