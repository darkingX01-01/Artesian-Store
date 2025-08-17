"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

interface User {
	id: number
	firstName: string
	lastName: string
	email: string
	cedula: string
	phone: string
	address?: string
	city?: string
	role: string
	status: string
	created_at: string
}

interface AuthContextType {
	user: User | null
	token: string | null
	login: (userData: User, userToken: string) => void
	logout: () => void
	isAuthenticated: boolean
	loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null)
	const [token, setToken] = useState<string | null>(null)
	const [loading, setLoading] = useState(true)

	// Verificar si hay una sesión guardada al cargar la aplicación
	useEffect(() => {
		const savedToken = localStorage.getItem('token')
		const savedUser = localStorage.getItem('user')

		if (savedToken && savedUser) {
			try {
				const userData = JSON.parse(savedUser)
				setUser(userData)
				setToken(savedToken)
			} catch (error) {
				console.error('Error parsing saved user data:', error)
				localStorage.removeItem('token')
				localStorage.removeItem('user')
			}
		}
		setLoading(false)
	}, [])

	const login = (userData: User, userToken: string) => {
		setUser(userData)
		setToken(userToken)
		localStorage.setItem('token', userToken)
		localStorage.setItem('user', JSON.stringify(userData))
	}

	const logout = () => {
		setUser(null)
		setToken(null)
		localStorage.removeItem('token')
		localStorage.removeItem('user')
	}

	const value = {
		user,
		token,
		login,
		logout,
		isAuthenticated: !!user && !!token,
		loading
	}

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
	const context = useContext(AuthContext)
	if (context === undefined) {
		throw new Error('useAuth must be used within an AuthProvider')
	}
	return context
}
