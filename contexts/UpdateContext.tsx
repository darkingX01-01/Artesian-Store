"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

interface UpdateContextType {
	lastUpdate: number
	triggerUpdate: () => void
	subscribeToUpdates: (callback: () => void) => () => void
}

const UpdateContext = createContext<UpdateContextType | undefined>(undefined)

export function UpdateProvider({ children }: { children: React.ReactNode }) {
	const [lastUpdate, setLastUpdate] = useState(Date.now())
	const [subscribers, setSubscribers] = useState<Set<() => void>>(new Set())
	const [errorCount, setErrorCount] = useState(0)
	const [isPollingDisabled, setIsPollingDisabled] = useState(false)

	const triggerUpdate = useCallback(() => {
		const now = Date.now()
		setLastUpdate(now)
		
		// Notificar a todos los suscriptores
		subscribers.forEach(callback => {
			try {
				callback()
			} catch (error) {
				console.error('Error en callback de actualización:', error)
			}
		})
	}, [subscribers])

	const subscribeToUpdates = useCallback((callback: () => void) => {
		setSubscribers(prev => new Set(prev).add(callback))
		
		// Retornar función de cleanup
		return () => {
			setSubscribers(prev => {
				const newSet = new Set(prev)
				newSet.delete(callback)
				return newSet
			})
		}
	}, [])

	// Polling cada 10 segundos para detectar cambios (reducido para evitar sobrecarga)
	useEffect(() => {
		if (isPollingDisabled) {
			console.log('Polling deshabilitado debido a errores consecutivos')
			return
		}

		const checkForUpdates = async () => {
			try {
				const response = await fetch('/api/admin/last-update', {
					method: 'GET',
					headers: {
						'Content-Type': 'application/json',
					},
					// Agregar timeout para evitar que se cuelgue
					signal: AbortSignal.timeout(5000)
				})

				if (!response.ok) {
					console.warn('Error en respuesta de actualizaciones:', response.status)
					setErrorCount(prev => prev + 1)
					return
				}

				const data = await response.json()
				
				if (data && data.lastUpdate && typeof data.lastUpdate === 'number') {
					// Reset error count on successful request
					setErrorCount(0)
					
					if (data.lastUpdate > lastUpdate) {
						console.log('¡Detectado cambio! Disparando actualización...')
						triggerUpdate()
					}
				}
			} catch (error) {
				setErrorCount(prev => prev + 1)
				
				// Solo loggear errores que no sean de timeout o conexión
				if (error.name !== 'AbortError' && error.name !== 'TimeoutError') {
					console.warn('Error verificando actualizaciones (se reintentará):', error.message)
				}
			}
		}

		// Hacer la primera verificación después de un pequeño delay
		const initialTimeout = setTimeout(checkForUpdates, 2000)

		// Luego continuar con el polling
		const interval = setInterval(checkForUpdates, 15000) // 15 segundos para reducir carga

		return () => {
			clearTimeout(initialTimeout)
			clearInterval(interval)
		}
	}, [lastUpdate, triggerUpdate, isPollingDisabled])

	// Deshabilitar polling si hay demasiados errores consecutivos
	useEffect(() => {
		if (errorCount >= 5) {
			console.warn('Demasiados errores consecutivos, deshabilitando polling por 1 minuto')
			setIsPollingDisabled(true)
			
			// Reactivar después de 1 minuto
			const timeout = setTimeout(() => {
				setIsPollingDisabled(false)
				setErrorCount(0)
				console.log('Reactivando polling de actualizaciones')
			}, 60000)

			return () => clearTimeout(timeout)
		}
	}, [errorCount])

	return (
		<UpdateContext.Provider value={{
			lastUpdate,
			triggerUpdate,
			subscribeToUpdates,
		}}>
			{children}
		</UpdateContext.Provider>
	)
}

export function useUpdates() {
	const context = useContext(UpdateContext)
	if (context === undefined) {
		throw new Error('useUpdates must be used within an UpdateProvider')
	}
	return context
}
