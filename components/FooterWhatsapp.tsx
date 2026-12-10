'use client'

import { useEffect, useState } from 'react'

export default function FooterWhatsapp() {
  const [phone, setPhone] = useState('')

  useEffect(() => {
    const fromEnv = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || ''
    fetch('/api/pages/contato')
      .then((response) => response.json())
      .then((data) => {
        const value = String(data?.whatsapp || fromEnv || '').replace(/\D/g, '')
        setPhone(value)
      })
      .catch(() => {
        setPhone(fromEnv.replace(/\D/g, ''))
      })
  }, [])

  if (!phone) return null

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 inline-flex text-sm text-stone-300 underline decoration-stone-500 underline-offset-4 hover:text-white"
    >
      WhatsApp
    </a>
  )
}
