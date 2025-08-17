"use client"

import { useState, useEffect } from "react"
import { Lock, ArrowLeft, ShoppingCart, CheckCircle, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export default function ResetPasswordPage() {
	const router = useRouter()
	const searchParams = useSearchParams()
	const [password, setPassword] = useState("")
	const [confirmPassword, setConfirmPassword] = useState("")
	const [isLoading, setIsLoading] = useState(false)
	const [isSuccess, setIsSuccess] = useState(false)
	const [error, setError] = useState("")
	const [tokenValid, setTokenValid] = useState<boolean | null>(null)
	const [userEmail, setUserEmail] = useState("")

	const token = searchParams?.get('token')

	useEffect(() => {
		if (!token) {
			setError("Token no válido")
			setTokenValid(false)
			return
		}

		// Verificar token
		const verifyToken = async () => {
			try {
				const response = await fetch(`/api/auth/reset-password?token=${token}`)
				const data = await response.json()

				if (response.ok) {
					setTokenValid(true)
					setUserEmail(data.email)
				} else {
					setTokenValid(false)
					setError(data.error || "Token inválido o expirado")
				}
			} catch (error) {
				setTokenValid(false)
				setError("Error verificando token")
			}
		}

		verifyToken()
	}, [token])

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError("")
		setIsLoading(true)

		// Validaciones
		if (password.length < 6) {
			setError("La contraseña debe tener al menos 6 caracteres")
			setIsLoading(false)
			return
		}

		if (password !== confirmPassword) {
			setError("Las contraseñas no coinciden")
			setIsLoading(false)
			return
		}

		try {
			const response = await fetch('/api/auth/reset-password', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					token,
					password
				}),
			})

			const data = await response.json()

			if (response.ok) {
				setIsSuccess(true)
			} else {
				setError(data.error || 'Error actualizando contraseña')
			}
		} catch (error) {
			setError('Error de conexión')
		} finally {
			setIsLoading(false)
		}
	}

	if (tokenValid === null) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
				<div className="text-center">
					<div className="w-8 h-8 border-2 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
					<p className="text-gray-600">Verificando token...</p>
				</div>
			</div>
		)
	}

	if (tokenValid === false) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
				<div className="w-full max-w-md">
					<Card className="backdrop-blur-sm bg-white/80 border-0 shadow-2xl">
						<CardHeader className="text-center pb-8">
							<div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
								<AlertCircle className="h-8 w-8 text-red-600" />
							</div>
							<CardTitle className="text-3xl font-bold text-gray-900">
								Token Inválido
							</CardTitle>
							<p className="text-gray-600 mt-2">
								{error || "El enlace de recuperación es inválido o ha expirado"}
							</p>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="text-center space-y-4">
								<Link href="/auth/forgot-password">
									<Button className="w-full">
										Solicitar Nuevo Enlace
									</Button>
								</Link>
								<Link href="/auth/login">
									<Button variant="outline" className="w-full">
										Volver al Login
									</Button>
								</Link>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
			{/* Animated Background Elements */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute top-20 left-10 w-32 h-32 bg-orange-200 rounded-full opacity-30 animate-pulse"></div>
				<div className="absolute bottom-20 right-10 w-40 h-40 bg-amber-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
				<div className="absolute top-1/2 left-1/2 w-24 h-24 bg-yellow-200 rounded-full opacity-25 animate-pulse delay-500"></div>
				<div className="absolute top-1/3 right-1/4 w-16 h-16 bg-orange-300 rounded-full opacity-20 animate-pulse delay-1500"></div>
			</div>

			{/* Header */}
			<header className="absolute top-0 left-0 right-0 z-50">
				<div className="container mx-auto px-4 py-4">
					<div className="flex items-center justify-between">
						<Link href="/" className="flex items-center space-x-2">
							<ArrowLeft className="h-5 w-5" />
							<span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
								ArtesanÍa
							</span>
						</Link>
						<div className="flex items-center space-x-4">
							<Link href="/products">
								<Button variant="ghost" size="icon">
									<ShoppingCart className="h-5 w-5" />
								</Button>
							</Link>
							<Link href="/auth/login">
								<Button variant="outline" size="sm">
									Iniciar Sesión
								</Button>
							</Link>
						</div>
					</div>
				</div>
			</header>

			<div className="w-full max-w-md z-10">
				<Card className="backdrop-blur-sm bg-white/80 border-0 shadow-2xl">
					<CardHeader className="text-center pb-8">
						<div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex items-center justify-center mb-4 animate-bounce">
							{isSuccess ? (
								<CheckCircle className="h-8 w-8 text-white" />
							) : (
								<Lock className="h-8 w-8 text-white" />
							)}
						</div>
						<CardTitle className="text-3xl font-bold text-gray-900">
							{isSuccess ? "¡Contraseña Actualizada!" : "Nueva Contraseña"}
						</CardTitle>
						<p className="text-gray-600 mt-2">
							{isSuccess 
								? "Tu contraseña ha sido actualizada exitosamente"
								: `Ingresa tu nueva contraseña para ${userEmail}`
							}
						</p>
					</CardHeader>

					<CardContent className="space-y-6">
						{!isSuccess ? (
							<form onSubmit={handleSubmit} className="space-y-4">
								{error && (
									<div className="p-3 rounded-lg bg-red-50 border border-red-200">
										<p className="text-red-600 text-sm">{error}</p>
									</div>
								)}

								<div className="space-y-2">
									<Label htmlFor="password" className="text-sm font-medium text-gray-700">
										Nueva Contraseña
									</Label>
									<div className="relative">
										<Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<Input
											id="password"
											type="password"
											placeholder="Mínimo 6 caracteres"
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											className="pl-10 h-12 border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-300"
											required
										/>
									</div>
								</div>

								<div className="space-y-2">
									<Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
										Confirmar Contraseña
									</Label>
									<div className="relative">
										<Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<Input
											id="confirmPassword"
											type="password"
											placeholder="Repite tu contraseña"
											value={confirmPassword}
											onChange={(e) => setConfirmPassword(e.target.value)}
											className="pl-10 h-12 border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-300"
											required
										/>
									</div>
								</div>

								<Button
									type="submit"
									className="w-full h-12 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-medium transition-all duration-300 transform hover:scale-105"
									disabled={isLoading}
								>
									{isLoading ? (
										<div className="flex items-center space-x-2">
											<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
											<span>Actualizando...</span>
										</div>
									) : (
										"Actualizar Contraseña"
									)}
								</Button>
							</form>
						) : (
							<div className="space-y-4">
								<div className="text-center">
									<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
										<CheckCircle className="h-8 w-8 text-green-600" />
									</div>
									<h3 className="text-lg font-semibold text-gray-900 mb-2">
										¡Contraseña actualizada exitosamente!
									</h3>
									<p className="text-gray-600 mb-6">
										Ya puedes iniciar sesión con tu nueva contraseña.
									</p>
								</div>

								<Link href="/auth/login">
									<Button className="w-full h-12">
										Ir al Login
									</Button>
								</Link>
							</div>
						)}

						<div className="text-center">
							<p className="text-gray-600">
								¿Recordaste tu contraseña?{" "}
								<Link href="/auth/login" className="text-orange-600 hover:text-orange-700 font-medium transition-colors">
									Inicia sesión aquí
								</Link>
							</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}

