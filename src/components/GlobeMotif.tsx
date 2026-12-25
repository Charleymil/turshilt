import { SantaHat } from './SantaHat'

interface GlobeMotifProps {
  className?: string
}

export function GlobeMotif({ className }: GlobeMotifProps) {
  return (
    <span className={`globe-motif ${className ?? ''}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 88 88" fill="none">
        <circle cx="44" cy="46" r="28" stroke="#8EC8EA" strokeWidth="1.6" />
        <ellipse cx="44" cy="46" rx="28" ry="11" stroke="#8EC8EA" strokeWidth="1.4" />
        <ellipse cx="44" cy="46" rx="12" ry="28" stroke="#8EC8EA" strokeWidth="1.4" />
        <path d="M16 46h56M44 18v56" stroke="#8EC8EA" strokeWidth="1.2" />
        <path
          d="M58 20c8 4 12 8 14 14"
          stroke="#8EC8EA"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <SantaHat className="globe-motif-hat" />
    </span>
  )
}
