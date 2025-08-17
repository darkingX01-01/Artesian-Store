"use client"

import { useState, useEffect } from "react"
import { 
  Save, 
  TestTube, 
  Settings, 
  Mail, 
  Bell, 
  Shield, 
  Database,
  Globe,
  Lock,
  Eye,
  EyeOff
} from "lucide-react"
import { useToast } from "@/contexts/ToastContext"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function SettingsPage() {
  const { showSuccess, showError, showWarning } = useToast()
  const [smtpSettings, setSmtpSettings] = useState({
    host: "",
    port: "",
    username: "",
    password: "",
    encryption: "tls",
  })

  const [generalSettings, setGeneralSettings] = useState({
    siteName: "Artesanía Store",
    siteUrl: "https://artesania-store.com",
    timezone: "America/Guayaquil",
    currency: "USD",
    language: "es",
  })

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    orderNotifications: true,
    stockNotifications: true,
    marketingEmails: false,
  })

  const [showPassword, setShowPassword] = useState(false)

  // Cargar configuraciones al montar el componente
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch('/api/admin/settings')
        if (response.ok) {
          const data = await response.json()
          if (data.smtp) {
            setSmtpSettings(data.smtp)
          }
          if (data.general) {
            setGeneralSettings(data.general)
          }
        }
      } catch (error) {
        console.error('Error cargando configuraciones:', error)
      }
    }
    
    loadSettings()
  }, [])

  const handleSaveSmtp = async () => {
    if (!smtpSettings.host || !smtpSettings.port || !smtpSettings.username || !smtpSettings.password) {
      showError("Error", "Por favor completa todos los campos de SMTP")
      return
    }

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'smtp',
          settings: smtpSettings
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccess("Configuración guardada", "La configuración SMTP se ha guardado correctamente")
      } else {
        showError("Error", data.error || "Error al guardar la configuración SMTP")
      }
    } catch (error) {
      console.error('Error guardando configuración SMTP:', error)
      showError("Error", "Error de conexión al guardar configuración")
    }
  }

  const handleTestSmtp = async () => {
    if (!smtpSettings.host || !smtpSettings.port || !smtpSettings.username || !smtpSettings.password) {
      showError("Error", "Por favor completa la configuración SMTP antes de probar")
      return
    }

    try {
      const response = await fetch('/api/admin/test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: smtpSettings.username // Enviar al mismo email configurado
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccess("Email enviado", `Se ha enviado un email de prueba a ${smtpSettings.username}. Revisa tu bandeja de entrada.`)
      } else {
        showError("Error SMTP", data.details || data.error || "Error al enviar email de prueba")
      }
    } catch (error) {
      console.error('Error probando SMTP:', error)
      showError("Error", "Error de conexión al probar SMTP")
    }
  }

  const handleSaveGeneral = async () => {
    if (!generalSettings.siteName || !generalSettings.siteUrl) {
      showError("Error", "Por favor completa los campos obligatorios")
      return
    }

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'general',
          settings: generalSettings
        })
      })

      const data = await response.json()

      if (response.ok) {
        showSuccess("Configuración guardada", "La configuración general se ha guardado correctamente")
      } else {
        showError("Error", data.error || "Error al guardar la configuración general")
      }
    } catch (error) {
      console.error('Error guardando configuración general:', error)
      showError("Error", "Error de conexión al guardar configuración")
    }
  }

  const handleSaveNotifications = () => {
    // Aquí iría la lógica para guardar configuración de notificaciones
    showSuccess("Configuración guardada", "La configuración de notificaciones se ha guardado correctamente")
  }

  const handleSmtpChange = (field: string, value: string) => {
    setSmtpSettings((prev) => ({ ...prev, [field]: value }))
  }

  const handleGeneralChange = (field: string, value: string) => {
    setGeneralSettings((prev) => ({ ...prev, [field]: value }))
  }

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotificationSettings((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-600">Gestiona la configuración del sistema</p>
      </div>

      <Tabs defaultValue="smtp" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="smtp" className="flex items-center space-x-2">
            <Mail className="h-4 w-4" />
            <span>SMTP</span>
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>General</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center space-x-2">
            <Bell className="h-4 w-4" />
            <span>Notificaciones</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center space-x-2">
            <Shield className="h-4 w-4" />
            <span>Seguridad</span>
          </TabsTrigger>
        </TabsList>

        {/* SMTP Settings */}
        <TabsContent value="smtp">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Configuración SMTP</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtp-host">Servidor SMTP</Label>
                  <Input
                    id="smtp-host"
                    value={smtpSettings.host}
                    onChange={(e) => handleSmtpChange("host", e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-port">Puerto</Label>
                  <Input
                    id="smtp-port"
                    value={smtpSettings.port}
                    onChange={(e) => handleSmtpChange("port", e.target.value)}
                    placeholder="587"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-username">Usuario</Label>
                <Input
                  id="smtp-username"
                  value={smtpSettings.username}
                  onChange={(e) => handleSmtpChange("username", e.target.value)}
                  placeholder="admin@artesania.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="smtp-password"
                    type={showPassword ? "text" : "password"}
                    value={smtpSettings.password}
                    onChange={(e) => handleSmtpChange("password", e.target.value)}
                    placeholder="Tu contraseña"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtp-encryption">Encriptación</Label>
                <Select value={smtpSettings.encryption} onValueChange={(value) => handleSmtpChange("encryption", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tls">TLS</SelectItem>
                    <SelectItem value="ssl">SSL</SelectItem>
                    <SelectItem value="none">Ninguna</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex space-x-2">
                <Button onClick={handleSaveSmtp} className="bg-purple-600 hover:bg-purple-700">
                  <Save className="h-4 w-4 mr-2" />
                  Guardar Configuración
                </Button>
                <Button variant="outline" onClick={handleTestSmtp}>
                  <TestTube className="h-4 w-4 mr-2" />
                  Probar Conexión
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Configuración General</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="site-name">Nombre del Sitio</Label>
                  <Input
                    id="site-name"
                    value={generalSettings.siteName}
                    onChange={(e) => handleGeneralChange("siteName", e.target.value)}
                    placeholder="Artesanía Store"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="site-url">URL del Sitio</Label>
                  <Input
                    id="site-url"
                    value={generalSettings.siteUrl}
                    onChange={(e) => handleGeneralChange("siteUrl", e.target.value)}
                    placeholder="https://artesania-store.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Zona Horaria</Label>
                  <Select value={generalSettings.timezone} onValueChange={(value) => handleGeneralChange("timezone", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/Guayaquil">Guayaquil (GMT-5)</SelectItem>
                      <SelectItem value="America/New_York">Nueva York (GMT-5)</SelectItem>
                      <SelectItem value="Europe/Madrid">Madrid (GMT+1)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Moneda</Label>
                  <Select value={generalSettings.currency} onValueChange={(value) => handleGeneralChange("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Idioma</Label>
                  <Select value={generalSettings.language} onValueChange={(value) => handleGeneralChange("language", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleSaveGeneral} className="bg-purple-600 hover:bg-purple-700">
                <Save className="h-4 w-4 mr-2" />
                Guardar Configuración
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Configuración de Notificaciones</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Notificaciones por Email</h4>
                    <p className="text-sm text-gray-600">Recibir notificaciones por correo electrónico</p>
                  </div>
                  <Button
                    variant={notificationSettings.emailNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleNotificationChange("emailNotifications", !notificationSettings.emailNotifications)}
                    className={notificationSettings.emailNotifications ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {notificationSettings.emailNotifications ? "Activado" : "Desactivado"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Notificaciones de Pedidos</h4>
                    <p className="text-sm text-gray-600">Notificar nuevos pedidos y actualizaciones</p>
                  </div>
                  <Button
                    variant={notificationSettings.orderNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleNotificationChange("orderNotifications", !notificationSettings.orderNotifications)}
                    className={notificationSettings.orderNotifications ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {notificationSettings.orderNotifications ? "Activado" : "Desactivado"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Alertas de Stock</h4>
                    <p className="text-sm text-gray-600">Notificar cuando los productos estén bajos en stock</p>
                  </div>
                  <Button
                    variant={notificationSettings.stockNotifications ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleNotificationChange("stockNotifications", !notificationSettings.stockNotifications)}
                    className={notificationSettings.stockNotifications ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {notificationSettings.stockNotifications ? "Activado" : "Desactivado"}
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Emails de Marketing</h4>
                    <p className="text-sm text-gray-600">Recibir promociones y ofertas especiales</p>
                  </div>
                  <Button
                    variant={notificationSettings.marketingEmails ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleNotificationChange("marketingEmails", !notificationSettings.marketingEmails)}
                    className={notificationSettings.marketingEmails ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {notificationSettings.marketingEmails ? "Activado" : "Desactivado"}
                  </Button>
                </div>
              </div>
              <Button onClick={handleSaveNotifications} className="bg-purple-600 hover:bg-purple-700">
                <Save className="h-4 w-4 mr-2" />
                Guardar Configuración
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Configuración de Seguridad</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Autenticación de Dos Factores</h4>
                  <p className="text-sm text-gray-600 mb-4">Aumenta la seguridad de tu cuenta con autenticación de dos factores</p>
                  <Button variant="outline" size="sm">
                    <Lock className="h-4 w-4 mr-2" />
                    Configurar 2FA
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Historial de Sesiones</h4>
                  <p className="text-sm text-gray-600 mb-4">Revisa y gestiona las sesiones activas</p>
                  <Button variant="outline" size="sm">
                    <Database className="h-4 w-4 mr-2" />
                    Ver Sesiones
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Cambiar Contraseña</h4>
                  <p className="text-sm text-gray-600 mb-4">Actualiza tu contraseña de administrador</p>
                  <Button variant="outline" size="sm">
                    <Lock className="h-4 w-4 mr-2" />
                    Cambiar Contraseña
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
} 