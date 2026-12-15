import Link from 'next/link'
import LogoMark from '@/components/LogoMark'
import { STORE_NAME } from '@/lib/brand'

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={STORE_NAME}>
      <LogoMark className="h-11 w-11 shrink-0" />
      {!compact && (
        <span className="hidden font-display text-[1.05rem] leading-tight text-stone-900 sm:block">
          {STORE_NAME}
        </span>
      )}
    </Link>
  )
}
