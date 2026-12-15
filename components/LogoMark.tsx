export default function LogoMark({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="64" cy="64" r="62" fill="#9a3412" />
      <circle cx="64" cy="64" r="54.5" fill="none" stroke="#f6e6d3" strokeWidth="2.2" />
      <g fill="none" stroke="#f6e6d3" strokeLinecap="round">
        <path d="M64 11.5v8" strokeWidth="2.6" />
        <path d="M64 108.5v8" strokeWidth="2.6" />
        <path d="M11.5 64h8" strokeWidth="2.6" />
        <path d="M108.5 64h8" strokeWidth="2.6" />
      </g>
      <g transform="rotate(-16 64 64)">
        <path
          d="M60 94C88 104 112 86 100 62"
          fill="none"
          stroke="#f6e6d3"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M64 28 L72.5 48 H55.5 Z" fill="#fffaf5" />
        <path d="M64 44v40" stroke="#fffaf5" strokeWidth="7.5" strokeLinecap="round" fill="none" />
        <ellipse cx="64" cy="93" rx="6.2" ry="8.2" fill="none" stroke="#fffaf5" strokeWidth="3.1" />
        <ellipse cx="64" cy="93" rx="2.1" ry="3.1" fill="#9a3412" />
        <circle cx="64" cy="64" r="5.2" fill="#9a3412" stroke="#fffaf5" strokeWidth="2" />
        <circle cx="64" cy="64" r="1.5" fill="#fffaf5" />
      </g>
    </svg>
  )
}
