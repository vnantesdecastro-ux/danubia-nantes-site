import Link from 'next/link'

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Danúbia Nantes Personalizados">
      <svg className="h-11 w-11" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#9a3412" />
        <circle cx="32" cy="32" r="25" fill="none" stroke="#f6e6d3" strokeWidth="1.25" opacity="0.55" />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fontFamily="Georgia, Times New Roman, serif"
          fontSize="18"
          fontWeight="700"
          fill="#fffaf5"
        >
          DN
        </text>
      </svg>
      {!compact && (
        <div className="hidden sm:block leading-tight">
          <p className="font-display text-[15px] tracking-[0.14em] text-stone-900">DANÚBIA NANTES</p>
          <p className="text-[10px] tracking-[0.32em] text-stone-500">PERSONALIZADOS</p>
        </div>
      )}
    </Link>
  )
}
