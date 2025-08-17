"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, Mail, Phone, MapPin, Clock, Send, ShoppingBag, Heart } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Header from "@/components/Header"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        alert("¡Mensaje enviado correctamente! Te responderemos pronto.")
        setFormData({ name: "", email: "", subject: "", message: "" })
      } else {
        alert(data.error || 'Error enviando el mensaje')
      }
    } catch (error) {
      alert('Error de conexión al enviar el mensaje')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      {/* Header */}
      <Header hideSearch={true} />

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Contáctanos</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            ¿Tienes alguna pregunta sobre nuestros productos artesanales? Estamos aquí para ayudarte. Ponte en contacto
            con nosotros.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Información de Contacto */}
          <div className="space-y-6">
            <Card className="p-6 bg-white shadow-lg">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Información de Contacto</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-4">
                <div className="flex items-start space-x-3">
                  <Mail className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Email</h4>
                    <p className="text-gray-600">darkc619@gmail.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Teléfono</h4>
                    <p className="text-gray-600">0967810302</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Dirección</h4>
                    <p className="text-gray-600">Aguapungo</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Horarios</h4>
                    <p className="text-gray-600">Lun - Vie: 9:00 AM - 6:00 PM</p>
                    <p className="text-gray-600">Sáb: 10:00 AM - 4:00 PM</p>
                    <p className="text-gray-600">Dom: Cerrado</p>
                  </div>
                </div>
              </CardContent>
            </Card>


          </div>

          {/* Formulario de Contacto */}
          <div>
            <Card className="p-8 bg-white shadow-lg">
              <CardHeader className="p-0 mb-6">
                <CardTitle className="text-2xl font-semibold text-gray-900">Envíanos un Mensaje</CardTitle>
                <p className="text-gray-600">Completa el formulario y te responderemos lo antes posible.</p>
              </CardHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre Completo *</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Tu nombre completo"
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      required
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.com"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      required
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Asunto *</Label>
                  <Select onValueChange={(value) => handleChange("subject", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un asunto" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Consulta General</SelectItem>
                      <SelectItem value="product">Pregunta sobre Producto</SelectItem>
                      <SelectItem value="order">Estado de Pedido</SelectItem>
                      <SelectItem value="return">Devolución/Cambio</SelectItem>
                      <SelectItem value="artisan">Ser Artesano</SelectItem>
                      <SelectItem value="wholesale">Ventas al Mayor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Mensaje *</Label>
                  <Textarea
                    id="message"
                    placeholder="Escribe tu mensaje aquí..."
                    value={formData.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    required
                    rows={6}
                    className="w-full resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
                  disabled={isLoading}
                >
                  <Send className="h-5 w-5 mr-2" />
                  {isLoading ? 'Enviando...' : 'Enviar Mensaje'}
                </Button>
              </form>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <Card className="p-8 bg-white shadow-lg">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-2xl font-semibold text-gray-900 text-center">Preguntas Frecuentes</CardTitle>
            </CardHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Cómo puedo rastrear mi pedido?</h4>
                  <p className="text-gray-600 text-sm">
                    Una vez que tu pedido sea enviado, recibirás un email con el número de seguimiento.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Ofrecen envío internacional?</h4>
                  <p className="text-gray-600 text-sm">
                    Actualmente enviamos a Estados Unidos, Canadá y México. Consulta por otros destinos.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Puedo devolver un producto?</h4>
                  <p className="text-gray-600 text-sm">
                    Sí, aceptamos devoluciones dentro de 30 días en condiciones originales.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Los productos son auténticos?</h4>
                  <p className="text-gray-600 text-sm">
                    Todos nuestros productos son 100% artesanales y hechos por artesanos certificados.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Hacen productos personalizados?</h4>
                  <p className="text-gray-600 text-sm">
                    Sí, muchos de nuestros artesanos ofrecen servicios de personalización. Contáctanos para más
                    detalles.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">¿Cómo puedo ser artesano partner?</h4>
                  <p className="text-gray-600 text-sm">
                    Envíanos un mensaje con "Ser Artesano" como asunto y te contactaremos.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
