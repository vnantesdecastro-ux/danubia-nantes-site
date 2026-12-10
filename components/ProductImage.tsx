'use client'

import { useState } from 'react'

type ProductImageProps = {
  src?: string | null
  alt: string
  className?: string
}

export default function ProductImage({ src, alt, className }: ProductImageProps) {
  const [failed, setFailed] = useState(false)
  const url = typeof src === 'string' ? src.trim() : ''

  if (!url || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center px-3 text-center text-sm text-stone-400">
        Sem imagem
      </div>
    )
  }

  return (
    // A foto pode vir de /uploads, do Vercel Blob ou de uma URL colada no admin.
    // <img> mostra o arquivo sem depender do domínio remoto do next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      className={className || 'absolute inset-0 h-full w-full object-cover'}
      onError={() => setFailed(true)}
    />
  )
}
