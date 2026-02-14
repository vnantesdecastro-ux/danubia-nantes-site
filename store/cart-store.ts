'use client'

import { create } from 'zustand'

export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  quantity: number
  slug: string
}

interface CartStore {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getTotal: () => number
  getItemCount: () => number
}

// Função para carregar items do localStorage de forma segura
const loadCartFromStorage = (): CartItem[] => {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem('cart-items')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: loadCartFromStorage(),
  
  addItem: (item) => {
    const items = get().items
    const existingItem = items.find((i) => i.id === item.id)
    let newItems: CartItem[]
    
    if (existingItem) {
      newItems = items.map((i) =>
        i.id === item.id
          ? { ...i, quantity: i.quantity + (item.quantity || 1) }
          : i
      )
    } else {
      newItems = [...items, { ...item, quantity: item.quantity || 1 }]
    }
    
    set({ items: newItems })
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart-items', JSON.stringify(newItems))
    }
  },
  
  removeItem: (id) => {
    const newItems = get().items.filter((item) => item.id !== id)
    set({ items: newItems })
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart-items', JSON.stringify(newItems))
    }
  },
  
  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(id)
      return
    }
    
    const newItems = get().items.map((item) =>
      item.id === id ? { ...item, quantity } : item
    )
    set({ items: newItems })
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart-items', JSON.stringify(newItems))
    }
  },
  
  clearCart: () => {
    set({ items: [] })
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cart-items')
    }
  },
  
  getTotal: () => {
    return get().items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    )
  },
  
  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0)
  },
}))

