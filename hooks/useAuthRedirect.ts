import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export function useAuthRedirect() {
  const router = useRouter()
  const { isAuthenticated, shouldRedirectToCart, setShouldRedirectToCart } = useAuth()

  useEffect(() => {
    if (isAuthenticated && shouldRedirectToCart) {
      // Limpiar la bandera de redirección
      setShouldRedirectToCart(false)
      // Redirigir al carrito
      router.push('/cart')
    }
  }, [isAuthenticated, shouldRedirectToCart, setShouldRedirectToCart, router])

  return { shouldRedirectToCart, setShouldRedirectToCart }
}

