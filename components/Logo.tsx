import Link from 'next/link'

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center space-x-2" aria-label="Danúbia Nantes Personalizados">
      <svg
        className="h-10 w-10 sm:h-12 sm:w-12"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dn-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#dn-logo)" />
        <circle cx="32" cy="32" r="26" fill="none" stroke="#fef3c7" strokeWidth="1.5" opacity="0.6" />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fontFamily="Georgia, Times New Roman, serif"
          fontSize="20"
          fontWeight="700"
          fill="white"
        >
          DN
        </text>
      </svg>
      {!compact && (
        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-amber-900 leading-tight">DANÚBIA NANTES</p>
          <p className="text-xs text-amber-700 tracking-wide">PERSONALIZADOS</p>
        </div>
      )}
    </Link>
  )
}
